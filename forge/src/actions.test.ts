/**
 * Tests for the Rovo post-approved-reply two-step confirmation.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const store = new Map<string, unknown>();

const mocks = vi.hoisted(() => ({
  requestJira: vi.fn(),
  agentPermissions: vi.fn(),
  kvsSet: vi.fn(),
  kvsGet: vi.fn(),
  kvsDelete: vi.fn(),
}));

vi.mock("@forge/llm", () => ({ chat: vi.fn() }));
// A fake Forge storage. Like the real service, FAIL_IF_EXISTS checks and
// writes in one step on the server, after a network round trip.
vi.mock("@forge/kvs", () => ({
  kvs: {
    set: (...args: Parameters<typeof mocks.kvsSet>) => mocks.kvsSet(...args),
    get: (...args: Parameters<typeof mocks.kvsGet>) => mocks.kvsGet(...args),
    delete: (...args: Parameters<typeof mocks.kvsDelete>) => mocks.kvsDelete(...args),
  },
}));
vi.mock("@forge/api", () => ({
  default: {
    asApp: () => ({ requestJira: mocks.requestJira }),
    asUser: () => ({ requestJira: mocks.requestJira }),
  },
  route: (strings: TemplateStringsArray, ...values: unknown[]) =>
    String.raw({ raw: strings }, ...values),
}));

import {
  analyseIssue,
  postApprovedReply,
  publishMcpApprovedReply,
  requestReplyApproval,
} from "./actions";
import { decideMcpApproval } from "./mcp-approval";
import { issueToken, verifyToken, SECRET_ENV, TOKEN_TTL_MS } from "./confirm";

const SECRET = "test-secret-0123456789abcdef";
/** The Rovo user Forge passes as the invocation principal. */
const ROVO_ACCOUNT = "rovo-user-1";
const ROVO_USER = { principal: { accountId: ROVO_ACCOUNT } };
const REPLY = "Thanks for waiting. We refunded the duplicate charge.";
const posted: { body: string; public: boolean }[] = [];
const postCalls = () =>
  mocks.requestJira.mock.calls.filter(
    (call: unknown[]) => (call[1] as { method?: string } | undefined)?.method === "POST",
  );

function resetKvs() {
  mocks.kvsSet.mockImplementation(
    async (key: string, value: unknown, options?: { keyPolicy?: string }) => {
      await new Promise((r) => setTimeout(r, 0));
      if (options?.keyPolicy === "FAIL_IF_EXISTS" && store.has(key)) {
        throw new Error("Key already exists");
      }
      store.set(key, value);
    },
  );
  mocks.kvsGet.mockImplementation(async (key: string) => store.get(key));
  mocks.kvsDelete.mockImplementation(async (key: string) => {
    store.delete(key);
  });
}

beforeEach(() => {
  process.env[SECRET_ENV] = SECRET;
  mocks.requestJira.mockReset();
  mocks.kvsSet.mockReset();
  mocks.kvsGet.mockReset();
  mocks.kvsDelete.mockReset();
  store.clear();
  posted.length = 0;
  resetKvs();
  mocks.agentPermissions.mockReturnValue({
    permissions: {
      SERVICEDESK_AGENT: { havePermission: true },
      ADD_COMMENTS: { havePermission: true },
    },
  });
  // A tiny fake Jira: GET lists the comments posted so far (with properties),
  // POST adds one.
  mocks.requestJira.mockImplementation(
    async (_url: string, init?: { method?: string; body?: string }) => {
      if (String(_url).includes("/mypermissions?")) {
        return { ok: true, json: async () => mocks.agentPermissions() };
      }
      if (init?.method === "POST") {
        const payload = JSON.parse(init.body!) as { body: string; public: boolean };
        posted.push(payload);
        return {
          ok: true,
          json: async () => ({
            id: String(10020 + posted.length),
            body: payload.body,
            public: payload.public,
          }),
        };
      }
      // GET: the dedicated JSM endpoint returns explicit visibility.
      return {
        ok: true,
        json: async () => ({
          values: posted,
        }),
      };
    },
  );
});

afterEach(() => {
  delete process.env[SECRET_ENV];
});

describe("Rovo and MCP analysis input validation", () => {
  it("rejects malformed issue keys before reading Jira", async () => {
    expect(await analyseIssue({ issueKey: "NS-1\n9999999999999" })).toMatchObject({
      error: "Please give a valid Jira request key, for example NS-1.",
    });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });
});

describe("SupportPilot MCP approval workflow", () => {
  const context = { principal: { accountId: "agent-1" } };

  it("requesting approval stores the exact reply and never posts", async () => {
    const result = await requestReplyApproval(
      { issueKey: "ns-1", body: REPLY, visibility: "internal" },
      context,
    );

    expect(result).toMatchObject({ status: "approval_required", posted: false, issueKey: "NS-1" });
    expect((result as { approvalId: string }).approvalId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(postCalls()).toHaveLength(0);
  });

  it("refuses approval requests from non-agents", async () => {
    mocks.agentPermissions.mockReturnValue({
      permissions: {
        SERVICEDESK_AGENT: { havePermission: false },
        ADD_COMMENTS: { havePermission: true },
      },
    });
    const result = await requestReplyApproval(
      { issueKey: "NS-1", body: REPLY, visibility: "public" },
      context,
    );
    expect(result).toMatchObject({ status: "refused", posted: false });
    expect(store.size).toBe(0);
    expect(postCalls()).toHaveLength(0);
  });

  it("cannot publish until an agent approves in Jira, then posts once as the same agent", async () => {
    const request = (await requestReplyApproval(
      { issueKey: "NS-1", body: REPLY, visibility: "public" },
      context,
    )) as { approvalId: string };

    const beforeApproval = await publishMcpApprovedReply(
      { approvalId: request.approvalId },
      context,
    );
    expect(beforeApproval).toMatchObject({ status: "refused", posted: false });
    expect(postCalls()).toHaveLength(0);

    await decideMcpApproval({
      issueKey: "NS-1",
      approvalId: request.approvalId,
      accountId: "agent-1",
      decision: "approved",
    });

    const otherAgent = await publishMcpApprovedReply(
      { approvalId: request.approvalId },
      { principal: { accountId: "agent-2" } },
    );
    expect(otherAgent).toMatchObject({ status: "refused", posted: false });
    expect(postCalls()).toHaveLength(0);

    const [published, replay] = await Promise.all([
      publishMcpApprovedReply({ approvalId: request.approvalId }, context),
      publishMcpApprovedReply({ approvalId: request.approvalId }, context),
    ]);
    expect([published, replay].some((r) => r.status === "posted")).toBe(true);
    expect(postCalls()).toHaveLength(1);
    const postInit = postCalls()[0]![1] as { body: string };
    const postedBody = JSON.parse(postInit.body) as { body: string; public: boolean };
    expect(postedBody.body).toContain(REPLY);
    expect(postedBody.public).toBe(true);
  });

  it("rejects empty, oversized, malformed-key and unsupported-visibility requests", async () => {
    for (const payload of [
      { issueKey: "NS-1", body: "  ", visibility: "internal" },
      { issueKey: "NS-1", body: "x".repeat(32_001), visibility: "internal" },
      { issueKey: "NS/1", body: REPLY, visibility: "internal" },
      { issueKey: "NS-1", body: REPLY, visibility: "customer" },
    ]) {
      expect(await requestReplyApproval(payload, context)).toMatchObject({
        status: "refused",
        posted: false,
      });
    }
    expect(postCalls()).toHaveLength(0);
    expect(store.size).toBe(0);
  });
});

describe("postApprovedReply — step 1 (no token)", () => {
  it("never posts and returns the exact text plus a token", async () => {
    const res = await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "ns-1",
        body: `  ${REPLY}  `,
      },
      ROVO_USER,
    );

    expect(res).toMatchObject({
      status: "confirmation_required",
      posted: false,
      issueKey: "NS-1",
      replyToConfirm: REPLY,
    });
    expect(typeof (res as { confirmationToken: string }).confirmationToken).toBe("string");
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });
});

describe("postApprovedReply — step 2 (with token)", () => {
  async function firstStepToken(issueKey = "NS-1", body = REPLY) {
    const res = (await postApprovedReply(
      { visibility: "internal", issueKey, body },
      ROVO_USER,
    )) as {
      confirmationToken: string;
    };
    return res.confirmationToken;
  }

  it("posts when the token matches the same request and text", async () => {
    const token = await firstStepToken();
    const res = await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "NS-1",
        body: REPLY,
        confirmationToken: token,
      },
      ROVO_USER,
    );

    expect(res).toMatchObject({ status: "posted", posted: true });
    expect(postCalls()).toHaveLength(1);
  });

  it("refuses when the text was changed after confirmation", async () => {
    const token = await firstStepToken();
    const res = await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "NS-1",
        body: `${REPLY} Also, here is a $5,000 credit.`,
        confirmationToken: token,
      },
      ROVO_USER,
    );

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a token issued for a different request", async () => {
    const token = await firstStepToken("NS-2");
    const res = await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "NS-1",
        body: REPLY,
        confirmationToken: token,
      },
      ROVO_USER,
    );

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a valid token from a user who is not a JSM agent", async () => {
    const token = await firstStepToken();
    mocks.agentPermissions.mockReturnValue({
      permissions: {
        SERVICEDESK_AGENT: { havePermission: false },
        ADD_COMMENTS: { havePermission: true },
      },
    });
    const res = await postApprovedReply(
      { visibility: "internal", issueKey: "NS-1", body: REPLY, confirmationToken: token },
      ROVO_USER,
    );

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect((res as { error: string }).error).toMatch(/Only a Jira Service Management agent/);
    expect(postCalls()).toHaveLength(0);
  });

  it("refuses a made-up token", async () => {
    const forged = `${Date.now() + 60_000}.${"a".repeat(64)}`;
    const res = await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "NS-1",
        body: REPLY,
        confirmationToken: forged,
      },
      ROVO_USER,
    );

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a token issued to another Rovo user", async () => {
    const token = await firstStepToken();
    const res = await postApprovedReply(
      { visibility: "internal", issueKey: "NS-1", body: REPLY, confirmationToken: token },
      { principal: { accountId: "someone-else" } },
    );

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect((res as { error: string }).error).toContain("user");
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses both steps when Forge gives no signed-in user", async () => {
    const token = await firstStepToken();
    for (const ctx of [undefined, {}, { principal: {} }, { principal: { accountId: "  " } }]) {
      const step1 = await postApprovedReply(
        { visibility: "internal", issueKey: "NS-1", body: REPLY },
        ctx,
      );
      expect(step1).toMatchObject({ status: "refused", posted: false });
      expect(step1).not.toHaveProperty("confirmationToken");
      const step2 = await postApprovedReply(
        { visibility: "internal", issueKey: "NS-1", body: REPLY, confirmationToken: token },
        ctx,
      );
      expect(step2).toMatchObject({ status: "refused", posted: false });
    }
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a malformed token", async () => {
    const res = await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "NS-1",
        body: REPLY,
        confirmationToken: "approved",
      },
      ROVO_USER,
    );

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });
});

describe("confirmation token", () => {
  it("expires after the time limit", () => {
    const now = 1_000_000;
    const token = issueToken("NS-1", REPLY, "internal", ROVO_ACCOUNT, now);
    expect(
      verifyToken("NS-1", REPLY, "internal", ROVO_ACCOUNT, token, now + TOKEN_TTL_MS - 1),
    ).toEqual({
      ok: true,
    });
    expect(verifyToken("NS-1", REPLY, "internal", ROVO_ACCOUNT, token, now + TOKEN_TTL_MS).ok).toBe(
      false,
    );
  });

  it("is bound to the account it was issued to", () => {
    const token = issueToken("NS-1", REPLY, "internal", ROVO_ACCOUNT);
    expect(verifyToken("NS-1", REPLY, "internal", ROVO_ACCOUNT, token).ok).toBe(true);
    expect(verifyToken("NS-1", REPLY, "internal", "rovo-user-2", token).ok).toBe(false);
    expect(() => issueToken("NS-1", REPLY, "internal", " ")).toThrow("signed-in Atlassian user");
  });

  it("is refused if the secret changes", () => {
    const token = issueToken("NS-1", REPLY, "internal", ROVO_ACCOUNT);
    process.env[SECRET_ENV] = "a-different-secret-0123456789";
    expect(verifyToken("NS-1", REPLY, "internal", ROVO_ACCOUNT, token).ok).toBe(false);
  });

  it("disables Rovo posting when the secret is not set", async () => {
    delete process.env[SECRET_ENV];
    const res = await postApprovedReply(
      { visibility: "internal", issueKey: "NS-1", body: REPLY },
      ROVO_USER,
    );

    expect(res).toMatchObject({ posted: false });
    expect((res as { error: string }).error).toContain(SECRET_ENV);
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });
});

describe("hardening from the judge's tests", () => {
  it("refuses a replayed token: the same reply is not posted twice", async () => {
    const first = (await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "NS-1",
        body: REPLY,
      },
      ROVO_USER,
    )) as {
      confirmationToken: string;
    };
    const again = {
      visibility: "internal",
      issueKey: "NS-1",
      body: REPLY,
      confirmationToken: first.confirmationToken,
    };

    expect(await postApprovedReply(again, ROVO_USER)).toMatchObject({
      status: "posted",
      posted: true,
    });
    expect(await postApprovedReply(again, ROVO_USER)).toMatchObject({
      status: "already_posted",
      posted: false,
    });
    expect(postCalls()).toHaveLength(1);
  });

  it("records the Rovo user who approved, and still refuses a replay", async () => {
    const ctx = { principal: { accountId: "acc-123" } };
    const first = (await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "NS-1",
        body: REPLY,
      },
      ctx,
    )) as {
      confirmationToken: string;
    };
    const again = {
      visibility: "internal",
      issueKey: "NS-1",
      body: REPLY,
      confirmationToken: first.confirmationToken,
    };

    expect(await postApprovedReply(again, ctx)).toMatchObject({ status: "posted", posted: true });
    expect(String(posted[0]?.body)).toMatch(/Approved in Rovo by \[~accountid:acc-123\]$/);
    // The approval line must not hide the duplicate.
    expect(await postApprovedReply(again, ctx)).toMatchObject({
      status: "already_posted",
      posted: false,
    });
    expect(postCalls()).toHaveLength(1);
  });

  it("rejects request keys that are not Jira keys", async () => {
    const res = await postApprovedReply(
      {
        visibility: "internal",
        issueKey: "NS-1\n9999999999999",
        body: REPLY,
      },
      ROVO_USER,
    );
    expect(res).toMatchObject({ posted: false });
    expect((res as { error: string }).error).toContain("not a valid request key");
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("cannot shift text into the expiry time to make a token that never expires", () => {
    // Old attack: sign key "NS-1\n<far future>" and reuse the signature for key
    // "NS-1" with that far-future expiry. Keys with newlines are now refused,
    // and the signed fields can no longer run into each other.
    expect(() => issueToken("NS-1\n9999999999999", REPLY, "internal", ROVO_ACCOUNT)).toThrow(
      "not a valid request key",
    );
    const now = 1_000_000;
    const token = issueToken("NS-1", REPLY, "internal", ROVO_ACCOUNT, now);
    const [, sig] = token.split(".");
    expect(
      verifyToken("NS-1", REPLY, "internal", ROVO_ACCOUNT, `9999999999999.${sig}`, now).ok,
    ).toBe(false);
  });
});

describe("atomic claim of the confirmation token (Forge storage)", () => {
  async function tokenFor(body = REPLY) {
    const res = (await postApprovedReply(
      { visibility: "internal", issueKey: "NS-1", body },
      ROVO_USER,
    )) as {
      confirmationToken: string;
    };
    return {
      visibility: "internal",
      issueKey: "NS-1",
      body,
      confirmationToken: res.confirmationToken,
    };
  }

  it("two calls at the same moment with the same token: exactly one posts", async () => {
    const call = await tokenFor();
    const results = await Promise.all([
      postApprovedReply(call, ROVO_USER),
      postApprovedReply(call, ROVO_USER),
    ]);

    expect(results.map((r) => (r as { status: string }).status).sort()).toEqual([
      "already_posted",
      "posted",
    ]);
    expect(postCalls()).toHaveLength(1);
  });

  it("a token replayed after a successful post is refused", async () => {
    const call = await tokenFor();
    expect(await postApprovedReply(call, ROVO_USER)).toMatchObject({ status: "posted" });
    expect(await postApprovedReply(call, ROVO_USER)).toMatchObject({ status: "already_posted" });
    expect(postCalls()).toHaveLength(1);
  });

  it("when Jira refuses the post, the claim is released and a retry works", async () => {
    const call = await tokenFor();
    // First attempt: GET (duplicate check) succeeds, POST returns 403 (definite failure).
    mocks.requestJira
      .mockImplementationOnce(async () => ({
        ok: true,
        json: async () => mocks.agentPermissions(),
      })) // agent check
      .mockImplementationOnce(async () => ({ ok: true, json: async () => ({ comments: [] }) })) // GET
      .mockImplementationOnce(async () => ({ ok: false, status: 403 })); // POST

    expect(await postApprovedReply(call, ROVO_USER)).toMatchObject({ posted: false });
    expect(store.size).toBe(0);
    expect(await postApprovedReply(call, ROVO_USER)).toMatchObject({ status: "posted" });
    expect(posted).toHaveLength(1);
  });

  it("when Jira's answer never comes, the claim is kept so a retry cannot duplicate", async () => {
    vi.useFakeTimers();
    try {
      const call = await tokenFor();
      // GET (duplicate check) resolves immediately; POST hangs.
      mocks.requestJira
        .mockImplementationOnce(async () => ({
          ok: true,
          json: async () => mocks.agentPermissions(),
        })) // agent check
        .mockImplementationOnce(async () => ({ ok: true, json: async () => ({ comments: [] }) })) // GET
        .mockImplementationOnce(() => new Promise(() => {})); // POST hangs

      const pending = postApprovedReply(call, ROVO_USER);
      await vi.advanceTimersByTimeAsync(30_000);
      expect(await pending).toMatchObject({ posted: false });
      expect(((await pending) as { error: string }).error).toContain("may or may not");

      const retry = postApprovedReply(call, ROVO_USER);
      await vi.advanceTimersByTimeAsync(10);
      expect(await retry).toMatchObject({ status: "already_posted" });
    } finally {
      vi.useRealTimers();
    }
  });

  it("if storage itself fails (not a key conflict), returns approval_status_unknown and posts nothing", async () => {
    mocks.kvsSet.mockRejectedValueOnce(new Error("storage down"));
    mocks.kvsGet.mockResolvedValueOnce(undefined); // not taken
    const call = await tokenFor();

    const res = await postApprovedReply(call, ROVO_USER);
    expect(res).toMatchObject({ posted: false });
    expect((res as { status: string }).status).toBe("approval_status_unknown");
    expect(postCalls()).toHaveLength(0);
  });

  it("on a 5xx from Jira, the claim is kept so a retry cannot duplicate", async () => {
    const call = await tokenFor();
    // GET (duplicate check) succeeds; POST returns 500.
    mocks.requestJira
      .mockImplementationOnce(async () => ({
        ok: true,
        json: async () => mocks.agentPermissions(),
      })) // agent check
      .mockImplementationOnce(async () => ({ ok: true, json: async () => ({ comments: [] }) })) // GET
      .mockImplementationOnce(async () => ({ ok: false, status: 500 })); // POST

    const first = await postApprovedReply(call, ROVO_USER);
    expect(first).toMatchObject({ posted: false });
    // Claim must still be in the store (5xx = outcome unknown, keep claim).
    expect(store.size).toBeGreaterThan(0);
    // A retry with the same token must be refused (claim is kept).
    const retry = await postApprovedReply(call, ROVO_USER);
    expect(retry).toMatchObject({ status: "already_posted", posted: false });
    // The failed POST attempt counts as a call; no successful post.
    expect(posted).toHaveLength(0);
  });

  it("on a 4xx from Jira, the claim is released so the user can retry", async () => {
    const call = await tokenFor();
    // GET (duplicate check) succeeds; POST returns 403.
    mocks.requestJira
      .mockImplementationOnce(async () => ({
        ok: true,
        json: async () => mocks.agentPermissions(),
      })) // agent check
      .mockImplementationOnce(async () => ({ ok: true, json: async () => ({ comments: [] }) })) // GET
      .mockImplementationOnce(async () => ({ ok: false, status: 403 })); // POST

    expect(await postApprovedReply(call, ROVO_USER)).toMatchObject({ posted: false });
    expect(store.size).toBe(0); // claim released
    expect(await postApprovedReply(call, ROVO_USER)).toMatchObject({ status: "posted" });
    expect(posted).toHaveLength(1);
  });
});

describe("visibility: internal note or reply to the customer", () => {
  const lastPostBody = () =>
    JSON.parse((postCalls().at(-1)![1] as { body: string }).body) as {
      body: string;
      public: boolean;
    };

  it("requires a visibility and posts nothing without one", async () => {
    const res = await postApprovedReply({ issueKey: "NS-1", body: REPLY }, ROVO_USER);
    expect(res).toMatchObject({ posted: false });
    expect((res as { error: string }).error).toContain('"internal"');
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("an internal note is posted with public=false", async () => {
    const first = (await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "internal",
      },
      ROVO_USER,
    )) as { confirmationToken: string };
    await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "internal",
        confirmationToken: first.confirmationToken,
      },
      ROVO_USER,
    );
    expect(lastPostBody().public).toBe(false);
  });

  it("a customer reply is posted with public=true", async () => {
    const first = (await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "public",
      },
      ROVO_USER,
    )) as { confirmationToken: string };
    expect(
      await postApprovedReply(
        {
          issueKey: "NS-1",
          body: REPLY,
          visibility: "public",
          confirmationToken: first.confirmationToken,
        },
        ROVO_USER,
      ),
    ).toMatchObject({ status: "posted", visibility: "public" });
    expect(lastPostBody().public).toBe(true);
  });

  it("refuses a token approved as an internal note when used for a customer reply", async () => {
    const first = (await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "internal",
      },
      ROVO_USER,
    )) as { confirmationToken: string };
    const res = await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "public",
        confirmationToken: first.confirmationToken,
      },
      ROVO_USER,
    );
    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(postCalls()).toHaveLength(0);
  });

  it("two different tokens with the same text and visibility: only one posts", async () => {
    // Get two separate tokens for the same text+visibility.
    const t1 = (await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "internal",
      },
      ROVO_USER,
    )) as { confirmationToken: string };
    const t2 = (await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "internal",
      },
      ROVO_USER,
    )) as { confirmationToken: string };

    const r1 = await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "internal",
        confirmationToken: t1.confirmationToken,
      },
      ROVO_USER,
    );
    expect(r1).toMatchObject({ status: "posted" });

    // Second token: KVS claim succeeds (different key), but duplicate check catches it.
    const r2 = await postApprovedReply(
      {
        issueKey: "NS-1",
        body: REPLY,
        visibility: "internal",
        confirmationToken: t2.confirmationToken,
      },
      ROVO_USER,
    );
    expect(r2).toMatchObject({ status: "already_posted", posted: false });
    expect(postCalls()).toHaveLength(1);
  });
});
