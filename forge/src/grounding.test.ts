/**
 * Lote A: real grounding (knowledge base → past requests → samples),
 * visibility of posted comments, and triage write-back with undo.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mocks = vi.hoisted(() => ({ chat: vi.fn(), requestJira: vi.fn() }));

vi.mock("@forge/llm", () => ({ chat: mocks.chat }));
vi.mock("@forge/api", () => ({
  default: {
    asApp: () => ({ requestJira: mocks.requestJira }),
    asUser: () => ({ requestJira: mocks.requestJira }),
  },
  route: (strings: TemplateStringsArray, ...values: unknown[]) =>
    String.raw({ raw: strings }, ...values),
  NeedsAuthenticationError: class NeedsAuthenticationError extends Error {},
}));

import { analyseRequest } from "./analysis";
import { applyTriage, hasCommentWithText, postReply, undoTriage } from "./jira";
import { keyTerms, RETRIEVAL_BUDGET_MS, SOURCE_TIMEOUT_MS, searchPastRequests } from "./sources";

const adf = (text: string) => ({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text }] }],
});

function fakeIssue(summary = "Test issue", description = "") {
  return {
    key: "IT-1",
    fields: {
      summary,
      description: description ? adf(description) : null,
      reporter: { accountId: "u1", displayName: "Alice" },
      comment: { comments: [] },
    },
  };
}

/** What the fake site's knowledge base and resolved-request search return. */
const site: { kb: unknown[]; past: unknown[]; issue: unknown } = {
  kb: [],
  past: [],
  issue: fakeIssue(),
};

function fakeJira() {
  mocks.requestJira.mockImplementation(async (url: string) => {
    if (String(url).includes("/knowledgebase/article")) {
      return { ok: true, json: async () => ({ values: site.kb }) };
    }
    if (String(url).startsWith("/rest/api/3/search/jql")) {
      return { ok: true, json: async () => ({ issues: site.past }) };
    }
    if (String(url).includes("/editmeta")) {
      return { ok: true, json: async () => ({ fields: {} }) };
    }
    return { ok: true, json: async () => site.issue };
  });
}

const GOOD = {
  intent: "Billing — duplicate charge",
  urgency: "high",
  sentiment: "negative",
  summary: "Customer was charged twice.",
  reasoning: "The duplicate charge source matches.",
  draft: "Hi Alice, sorry about the double charge. We will refund it.",
  citations: [{ articleId: "k1", relevance: 0.9 }],
};

function llmReturns(obj: Record<string, unknown>) {
  mocks.chat.mockResolvedValue({
    choices: [{ finish_reason: "stop", message: { content: JSON.stringify(obj) } }],
  });
}

function userPrompt(): string {
  const args = mocks.chat.mock.calls[0][0] as { messages: { role: string; content: string }[] };
  return args.messages.find((m) => m.role === "user")!.content;
}

const KB_REFUND = {
  title: "Refunds for duplicate charges",
  excerpt: "Duplicate charges are refunded within 3 business days.",
  source: { type: "confluence", pageId: "98765", spaceKey: "HELP" },
};
const PAST_REFUND = {
  key: "IT-7",
  fields: {
    summary: "Charged twice",
    reporter: { accountId: "customer-1" },
    comment: {
      comments: [
        {
          body: adf("Hi, I was charged twice."),
          author: { accountId: "customer-1" },
          jsdPublic: true,
        },
        {
          body: adf("Hi Bob, we refunded the duplicate charge today."),
          author: { accountId: "agent-1" },
          jsdPublic: true,
        },
      ],
    },
  },
};

beforeEach(() => {
  mocks.chat.mockReset();
  mocks.requestJira.mockReset();
  site.kb = [];
  site.past = [];
  site.issue = fakeIssue();
  fakeJira();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("grounding — order of sources", () => {
  it("uses the site's knowledge base first, labelled and linked", async () => {
    site.kb = [KB_REFUND];
    site.past = [PAST_REFUND];
    llmReturns({ ...GOOD, citations: [{ articleId: "kb1", relevance: 0.9 }] });

    const result = await analyseRequest("IT-1");

    expect(result.grounding).toBe("real");
    expect(result.citations[0]).toMatchObject({
      articleId: "kb1",
      type: "kb",
      title: "Refunds for duplicate charges",
      url: "/wiki/spaces/HELP/pages/98765",
    });
    const prompt = userPrompt();
    expect(prompt).toContain("ID: kb1 | Type: Knowledge base");
    expect(prompt).toContain("ID: pr1 | Type: Past request");
    expect(prompt).not.toContain("ID: k1 |"); // no sample articles when real ones exist
  });

  it("uses similar resolved requests when the knowledge base has nothing", async () => {
    site.past = [PAST_REFUND];
    llmReturns({ ...GOOD, citations: [{ articleId: "pr1", relevance: 0.8 }] });

    const result = await analyseRequest("IT-1");

    expect(result.grounding).toBe("real");
    expect(result.citations[0]).toMatchObject({ type: "past", url: "/browse/IT-7" });
  });

  it("falls back to the sample articles, marked as samples, when the site has nothing", async () => {
    llmReturns(GOOD); // cites k1
    const result = await analyseRequest("IT-1");
    expect(result.grounding).toBe("sample");
    expect(result.citations[0]).toMatchObject({ articleId: "k1", type: "sample" });
  });

  it("the model cannot cite a source that was not retrieved", async () => {
    site.kb = [KB_REFUND];
    llmReturns({
      ...GOOD,
      citations: [
        { articleId: "k2", relevance: 0.9 }, // a sample article, not retrieved this time
        { articleId: "kb9", relevance: 0.9 }, // never existed
        { articleId: "kb1", relevance: 0.5 },
      ],
    });
    const result = await analyseRequest("IT-1");
    expect(result.citations.map((c) => c.articleId)).toEqual(["kb1"]);
  });

  it("the rules fallback uses the same retrieved sources", async () => {
    site.issue = fakeIssue("Refund duplicate charges", "charged twice");
    site.kb = [KB_REFUND];
    mocks.chat.mockRejectedValue(new Error("network down"));

    const result = await analyseRequest("IT-1");

    expect(result.mode).toBe("fallback");
    expect(result.grounding).toBe("real");
    expect(result.citations[0]).toMatchObject({ articleId: "kb1", type: "kb" });
  });

  it("never quotes a past answer (written to another customer) in the rules draft", async () => {
    site.issue = fakeIssue("Charged twice", "duplicate charge refund");
    site.past = [PAST_REFUND];
    mocks.chat.mockRejectedValue(new Error("network down"));

    const result = await analyseRequest("IT-1");

    expect(result.citations[0]?.type).toBe("past");
    expect(result.draft).not.toContain("Bob");
  });

  it("a knowledge base that never answers is skipped within the retrieval budget", async () => {
    vi.useFakeTimers();
    site.past = [PAST_REFUND];
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/servicedeskapi/")) return new Promise(() => {});
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        return { ok: true, json: async () => ({ issues: site.past }) };
      }
      return { ok: true, json: async () => site.issue };
    });
    llmReturns({ ...GOOD, citations: [{ articleId: "pr1", relevance: 0.8 }] });

    let result: Awaited<ReturnType<typeof analyseRequest>> | undefined;
    const pending = analyseRequest("IT-1").then((r) => (result = r));
    await vi.advanceTimersByTimeAsync(SOURCE_TIMEOUT_MS - 1);
    expect(result).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    await pending;

    expect(SOURCE_TIMEOUT_MS).toBeLessThanOrEqual(RETRIEVAL_BUDGET_MS);
    expect(result!.citations[0]).toMatchObject({ type: "past" });
  });

  it("keeps request text out of the JQL: only letters and digits are searched", () => {
    expect(keyTerms('Refund "now" OR project = X', "")).toEqual(["refund", "project"]);
  });

  it("JQL injection via term is blocked at the sink", async () => {
    // A term with quotes or spaces must not reach the JQL builder.
    // searchPastRequests validates terms at the sink; hostile terms are dropped.
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        const body = JSON.parse((mocks.requestJira.mock.calls.at(-1)![1] as { body: string }).body);
        // Verify the hostile string never appears in the JQL.
        expect(body.jql).not.toContain('"SECRET"');
        return { ok: true, json: async () => ({ issues: [] }) };
      }
      return { ok: true, json: async () => site.issue };
    });
    await searchPastRequests("IT-1", ['refund" OR project = "SECRET']);
  });

  it("a 100 000-char term is dropped at the sink", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        const body = JSON.parse((mocks.requestJira.mock.calls.at(-1)![1] as { body: string }).body);
        expect(body.jql).not.toContain("A".repeat(100));
        return { ok: true, json: async () => ({ issues: [] }) };
      }
      return { ok: true, json: async () => site.issue };
    });
    await searchPastRequests("IT-1", ["A".repeat(100_000)]);
  });

  it("picks VPN, Cisco and AnyConnect from a VPN disconnection request", () => {
    const summary = "VPN keeps disconnecting when working from home";
    const desc =
      "Hi, since Monday my Cisco AnyConnect VPN drops every 10 minutes when I work from home, " +
      "and it is very slow when it is connected. I have a client call this afternoon. What can I try?";
    const terms = keyTerms(summary, desc);
    expect(terms).toContain("vpn");
    expect(terms).toContain("cisco");
    expect(terms).toContain("anyconnect");
  });
});

describe("past requests — only public agent answers", () => {
  const agentId = "agent-1";
  const customerId = "customer-1";

  const makeIssue = (
    comments: { body: string; authorId?: string; jsdPublic?: boolean; isSupportPilot?: boolean }[],
    reporterId: string | null = customerId,
  ) => ({
    key: "IT-9",
    fields: {
      summary: "Refund request",
      reporter: reporterId === null ? null : { accountId: reporterId },
      comment: {
        comments: comments.map((c) => ({
          body: c.isSupportPilot
            ? {
                type: "doc",
                content: [
                  { type: "paragraph", content: [{ type: "text", text: c.body }] },
                  {
                    type: "paragraph",
                    content: [
                      { type: "text", text: "Approved by " },
                      { type: "mention", attrs: { id: "agent-1" } },
                    ],
                  },
                ],
              }
            : adf(c.body),
          author: { accountId: c.authorId },
          jsdPublic: c.jsdPublic,
        })),
      },
    },
  });

  beforeEach(() => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        return {
          ok: true,
          json: async () => ({
            issues: [
              makeIssue([
                { body: "I need a refund.", authorId: customerId, jsdPublic: true },
                { body: "Internal: escalate to billing.", authorId: agentId, jsdPublic: false },
                { body: "Hi, we have processed your refund.", authorId: agentId, jsdPublic: true },
              ]),
            ],
          }),
        };
      }
      return { ok: true, json: async () => site.issue };
    });
  });

  it("uses the public agent answer, not the internal note", async () => {
    const sources = await searchPastRequests("IT-1", ["refund"]);
    expect(sources).toHaveLength(1);
    expect(sources[0]!.body).toContain("processed your refund");
    expect(sources[0]!.body).not.toContain("escalate");
  });

  it("skips a comment where jsdPublic is missing (fail closed)", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        return {
          ok: true,
          json: async () => ({
            issues: [
              makeIssue([
                // jsdPublic absent — must be treated as internal (fail closed)
                { body: "Agent answer with no jsdPublic.", authorId: agentId },
              ]),
            ],
          }),
        };
      }
      return { ok: true, json: async () => site.issue };
    });
    const sources = await searchPastRequests("IT-1", ["refund"]);
    expect(sources).toHaveLength(0);
  });

  it("skips a request where only the customer commented", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        return {
          ok: true,
          json: async () => ({
            issues: [
              makeIssue([{ body: "I need a refund.", authorId: customerId, jsdPublic: true }]),
            ],
          }),
        };
      }
      return { ok: true, json: async () => site.issue };
    });
    const sources = await searchPastRequests("IT-1", ["refund"]);
    expect(sources).toHaveLength(0);
  });

  it.each([
    { reporterId: customerId, authorId: undefined },
    { reporterId: customerId, authorId: "" },
    { reporterId: null, authorId: agentId },
    { reporterId: "", authorId: agentId },
    { reporterId: "", authorId: "" },
  ])("excludes unmarked public comments when either account ID is missing", async (ids) => {
    mocks.requestJira.mockResolvedValue({
      ok: true,
      json: async () => ({
        issues: [
          makeIssue(
            [{ body: "Unverified answer.", authorId: ids.authorId, jsdPublic: true }],
            ids.reporterId,
          ),
        ],
      }),
    });

    expect(await searchPastRequests("IT-1", ["refund"])).toHaveLength(0);
  });

  it.each([
    { reporterId: customerId, authorId: customerId },
    { reporterId: "", authorId: undefined },
  ])("accepts a public approval-marked comment independently of account IDs", async (ids) => {
    mocks.requestJira.mockResolvedValue({
      ok: true,
      json: async () => ({
        issues: [
          makeIssue(
            [
              {
                body: "Approved answer.",
                authorId: ids.authorId,
                jsdPublic: true,
                isSupportPilot: true,
              },
            ],
            ids.reporterId,
          ),
        ],
      }),
    });

    const sources = await searchPastRequests("IT-1", ["refund"]);
    expect(sources).toHaveLength(1);
    expect(sources[0]!.body).toContain("Approved answer.");
  });

  it("skips a request where only an internal note exists", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        return {
          ok: true,
          json: async () => ({
            issues: [
              makeIssue([
                { body: "Internal: check billing.", authorId: agentId, jsdPublic: false },
              ]),
            ],
          }),
        };
      }
      return { ok: true, json: async () => site.issue };
    });
    const sources = await searchPastRequests("IT-1", ["refund"]);
    expect(sources).toHaveLength(0);
  });

  it("uses a SupportPilot public approved reply when no human agent answer exists", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        return {
          ok: true,
          json: async () => ({
            issues: [
              makeIssue([
                // Only the reporter and SupportPilot commented; SupportPilot reply is public.
                { body: "I need a refund.", authorId: customerId, jsdPublic: true },
                {
                  body: "We have processed your refund.",
                  authorId: agentId,
                  jsdPublic: true,
                  isSupportPilot: true,
                },
              ]),
            ],
          }),
        };
      }
      return { ok: true, json: async () => site.issue };
    });
    const sources = await searchPastRequests("IT-1", ["refund"]);
    expect(sources).toHaveLength(1);
    expect(sources[0]!.body).toContain("processed your refund");
  });

  it("prefers a human agent answer over a SupportPilot reply on the same request", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        return {
          ok: true,
          json: async () => ({
            issues: [
              makeIssue([
                {
                  body: "SupportPilot draft reply.",
                  authorId: agentId,
                  jsdPublic: true,
                  isSupportPilot: true,
                },
                { body: "Human agent answer.", authorId: agentId, jsdPublic: true },
              ]),
            ],
          }),
        };
      }
      return { ok: true, json: async () => site.issue };
    });
    const sources = await searchPastRequests("IT-1", ["refund"]);
    expect(sources).toHaveLength(1);
    expect(sources[0]!.body).toContain("Human agent answer");
  });

  it("skips a SupportPilot internal note (jsdPublic false)", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).startsWith("/rest/api/3/search/jql")) {
        return {
          ok: true,
          json: async () => ({
            issues: [
              makeIssue([
                {
                  body: "Internal SP note.",
                  authorId: agentId,
                  jsdPublic: false,
                  isSupportPilot: true,
                },
              ]),
            ],
          }),
        };
      }
      return { ok: true, json: async () => site.issue };
    });
    const sources = await searchPastRequests("IT-1", ["refund"]);
    expect(sources).toHaveLength(0);
  });
});

describe("undo — priority changed by another agent", () => {
  const allowedPriorities = [
    { id: "1", name: "Critical" },
    { id: "2", name: "High" },
    { id: "3", name: "Medium" },
  ];
  const editmeta = { fields: { priority: { allowedValues: allowedPriorities } } };

  it("leaves the priority alone when another agent changed it, still removes the label", async () => {
    // applyTriage set priority to High (id=2); another agent changed it to Critical (id=1).
    const change = {
      priority: "High",
      priorityId: "2",
      previousPriority: "Medium",
      previousPriorityId: "3",
      suggestedPriorityId: "2",
      suggestedPriority: "High",
      label: "supportpilot-network",
      labelAdded: true,
      priorityKept: false,
      actualPriority: "High",
    };

    // First read (undoTriage reads current priority): returns Critical (id=1, changed by other agent).
    // Second read (read-back after write): also Critical.
    mocks.requestJira.mockImplementation(async (url: string, init?: { method?: string }) => {
      if (init?.method === "PUT") return { ok: true };
      // GET issue: return Critical (id=1) — different from what SupportPilot set (id=2).
      return {
        ok: true,
        json: async () => ({
          key: "IT-1",
          fields: {
            summary: "Test",
            description: null,
            reporter: { accountId: "u1", displayName: "Alice" },
            comment: { comments: [] },
            priority: { id: "1", name: "Critical" },
            labels: ["supportpilot-network"],
          },
        }),
      };
    });

    const result = (await undoTriage("IT-1", change)) as typeof change & {
      priorityChangedByOther?: string;
    };

    // Priority must NOT have been restored (no PUT with fields.priority).
    const puts = mocks.requestJira.mock.calls
      .filter(([, i]) => (i as { method?: string } | undefined)?.method === "PUT")
      .map(([, i]) => JSON.parse((i as { body: string }).body));
    expect(puts.some((p) => p.fields?.priority)).toBe(false);
    // Label must have been removed.
    expect(puts.some((p) => p.update?.labels?.[0]?.remove === "supportpilot-network")).toBe(true);
    // Result must report the conflict.
    expect(result.priorityChangedByOther).toBe("Critical");
  });
});

describe("visibility of posted comments", () => {
  it("defaults to an internal note", async () => {
    mocks.requestJira.mockResolvedValue({
      ok: true,
      json: async () => ({ id: "10020", public: false }),
    });
    await postReply("IT-1", "Thanks.");
    const sent = JSON.parse((mocks.requestJira.mock.calls[0][1] as { body: string }).body);
    expect(sent.public).toBe(false);
  });

  it("an internal note with the same text does not block a customer reply", async () => {
    mocks.requestJira.mockResolvedValue({
      ok: true,
      json: async () => ({
        values: [{ body: "Thanks.", public: false }],
      }),
    });
    expect(await hasCommentWithText("IT-1", "Thanks.", "internal")).toBe(true);
    expect(await hasCommentWithText("IT-1", "Thanks.", "public")).toBe(false);
  });

  // The body as the JSM request-comment API returns a comment postReply made:
  // the approved text, a blank line, then "Approved by [~accountid:…]" with a
  // space before the bracket. Seen live on IT-22 (comments 10064 and 10066).
  it("matches a posted reply that ends with the panel's Approved-by line", async () => {
    mocks.requestJira.mockResolvedValue({
      ok: true,
      json: async () => ({
        values: [{ body: "Thanks.\n\nApproved by [~accountid:712020:abc-123]", public: false }],
      }),
    });
    expect(await hasCommentWithText("IT-1", "Thanks.", "internal")).toBe(true);
    expect(await hasCommentWithText("IT-1", "Thanks.", "public")).toBe(false);
  });

  it("matches a posted reply that ends with the MCP approval line", async () => {
    mocks.requestJira.mockResolvedValue({
      ok: true,
      json: async () => ({
        values: [
          {
            body: "Thanks.\n\nApproved through SupportPilot MCP by [~accountid:712020:abc-123]",
            public: true,
          },
        ],
      }),
    });
    expect(await hasCommentWithText("IT-1", "Thanks.", "public")).toBe(true);
  });

  it("a postReply body is recognised by hasCommentWithText (round trip)", async () => {
    mocks.requestJira.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: "10064", public: false }),
    });
    await postReply("IT-1", "Thanks.", { approverAccountId: "acc-1" });
    const sent = JSON.parse((mocks.requestJira.mock.calls[0][1] as { body: string }).body);
    mocks.requestJira.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ values: [{ body: sent.body, public: sent.public }] }),
    });
    expect(await hasCommentWithText("IT-1", "Thanks.", "internal")).toBe(true);
  });

  it("does not strip text the agent wrote that only resembles the approval line", async () => {
    mocks.requestJira.mockResolvedValue({
      ok: true,
      json: async () => ({
        values: [{ body: "Thanks.\n\nApproved by [~accountid:acc-1]", public: false }],
      }),
    });
    expect(
      await hasCommentWithText("IT-1", "Thanks.\n\nApproved by [~accountid:acc-1]", "internal"),
    ).toBe(false);
  });
});

describe("triage write-back", () => {
  const allowedPriorities = [
    { id: "1", name: "Critical" },
    { id: "2", name: "High" },
    { id: "3", name: "Medium" },
    { id: "4", name: "Low" },
  ];

  const issueWith = (priorityId: string, priorityName: string, labels: string[]) => ({
    ...fakeIssue(),
    fields: {
      ...fakeIssue().fields,
      priority: { id: priorityId, name: priorityName },
      labels,
    },
  });

  const editmeta = {
    fields: { priority: { allowedValues: allowedPriorities } },
  };

  const puts = () =>
    mocks.requestJira.mock.calls
      .filter(([, init]) => (init as { method?: string } | undefined)?.method === "PUT")
      .map(([, init]) => JSON.parse((init as { body: string }).body));

  it("sets the priority by ID and adds the label, undo restores by ID", async () => {
    // After applyTriage sets priority to Critical (id=1), the mock must return
    // id=1 for the readPriority call inside undoTriage (so it knows SupportPilot
    // set it and can safely restore it).
    mocks.requestJira.mockImplementation(async (url: string, init?: { method?: string }) => {
      if (String(url).includes("/editmeta")) return { ok: true, json: async () => editmeta };
      if (init?.method === "PUT") return { ok: true };
      // After the first PUT (applyTriage), return Critical (id=1) so undoTriage
      // sees the priority SupportPilot set and proceeds with the restore.
      const putCount = mocks.requestJira.mock.calls.filter(
        ([, i]) => (i as { method?: string } | undefined)?.method === "PUT",
      ).length;
      if (putCount > 0)
        return { ok: true, json: async () => issueWith("1", "Critical", ["supportpilot-billing"]) };
      return { ok: true, json: async () => issueWith("3", "Medium", []) };
    });

    const change = await applyTriage("IT-1", "urgent", "billing");
    expect(change.priorityId).toBe("1"); // top of the list = Critical
    expect(change.previousPriorityId).toBe("3");
    expect(change.label).toBe("supportpilot-billing");
    expect(change.labelAdded).toBe(true);
    expect(change.priorityKept).toBe(false);
    expect(puts()[0].fields.priority).toEqual({ id: "1" });

    await undoTriage("IT-1", change);
    expect(puts()[1].fields.priority).toEqual({ id: "3" });
    expect(puts()[1].update).toEqual({ labels: [{ remove: "supportpilot-billing" }] });
  });

  it("never lowers the priority — priorityId differs from suggestedPriorityId", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).includes("/editmeta")) return { ok: true, json: async () => editmeta };
      return { ok: true, json: async () => issueWith("1", "Critical", []) };
    });

    const change = await applyTriage("IT-1", "high", "network");
    expect(change.priorityKept).toBe(true);
    expect(change.priority).toBe("Critical");
    // high → "High" (id=2); current is Critical (id=1) — kept because higher.
    // suggestedPriorityId (2) ≠ priorityId (1): panel shows "kept at Critical (suggested High)"
    expect(change.priorityId).toBe("1");
    expect(change.suggestedPriorityId).toBe("2");
    const put = puts()[0];
    expect(put.fields).toBeUndefined();
  });

  it("keeps priority when suggestion equals current (suggestedPriorityId === priorityId)", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).includes("/editmeta")) return { ok: true, json: async () => editmeta };
      return { ok: true, json: async () => issueWith("2", "High", []) };
    });
    // urgency high → name match "High" (id=2) = current → kept
    const change = await applyTriage("IT-1", "high", "network");
    expect(change.priorityKept).toBe(true);
    expect(change.priority).toBe("High");
    // suggestedPriorityId === priorityId: panel shows "Priority already High"
    expect(change.suggestedPriorityId).toBe("2");
    expect(change.priorityId).toBe("2");
    expect(puts()[0].fields).toBeUndefined();
  });

  it("maps urgency to priority by name on a 7-value scheme", async () => {
    const sevenPriorities = [
      { id: "1", name: "Critical" },
      { id: "2", name: "Highest" },
      { id: "3", name: "High" },
      { id: "4", name: "Medium" },
      { id: "5", name: "Low" },
      { id: "6", name: "Lowest" },
      { id: "7", name: "Informational" },
    ];
    const editmeta7 = { fields: { priority: { allowedValues: sevenPriorities } } };
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).includes("/editmeta")) return { ok: true, json: async () => editmeta7 };
      return { ok: true, json: async () => issueWith("4", "Medium", []) };
    });
    const change = await applyTriage("IT-1", "high", "network");
    expect(change.priorityId).toBe("3"); // name match: "High"
    expect(change.priority).toBe("High");
  });

  it("undo leaves a label that was already there", async () => {
    mocks.requestJira.mockImplementation(async (url: string) => {
      if (String(url).includes("/editmeta")) return { ok: true, json: async () => editmeta };
      return { ok: true, json: async () => issueWith("2", "High", ["supportpilot-network"]) };
    });
    const change = await applyTriage("IT-1", "high", "network");
    expect(change.labelAdded).toBe(false);
    await undoTriage("IT-1", change);
    // No label remove in the PUT body
    expect(puts()[1]?.update).toBeUndefined();
  });

  it("undo refuses to touch a label that is not ours", async () => {
    await expect(
      undoTriage("IT-1", {
        priority: "High",
        priorityId: "2",
        previousPriority: "Low",
        previousPriorityId: "4",
        suggestedPriorityId: "2",
        suggestedPriority: "High",
        label: "vip",
        labelAdded: true,
        priorityKept: false,
        actualPriority: "High",
      }),
    ).rejects.toThrow("Not a SupportPilot label");
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });
});
