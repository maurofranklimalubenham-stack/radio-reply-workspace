/**
 * Tests for the Rovo post-approved-reply two-step confirmation.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mocks = vi.hoisted(() => ({ requestJira: vi.fn(), store: new Map<string, unknown>() }));

vi.mock("@forge/llm", () => ({ chat: vi.fn() }));
// A fake Forge storage. Like the real service, FAIL_IF_EXISTS checks and
// writes in one step on the server, after a network round trip.
vi.mock("@forge/kvs", () => ({
  kvs: {
    set: vi.fn(async (key: string, value: unknown, options?: { keyPolicy?: string }) => {
      await new Promise((r) => setTimeout(r, 0));
      if (options?.keyPolicy === "FAIL_IF_EXISTS" && mocks.store.has(key)) {
        throw new Error("Key already exists");
      }
      mocks.store.set(key, value);
    }),
    get: vi.fn(async (key: string) => mocks.store.get(key)),
    delete: vi.fn(async (key: string) => {
      mocks.store.delete(key);
    }),
  },
}));
vi.mock("@forge/api", () => ({
  default: { asApp: () => ({ requestJira: mocks.requestJira }) },
  route: (strings: TemplateStringsArray, ...values: unknown[]) =>
    String.raw({ raw: strings }, ...values),
}));

import { postApprovedReply } from "./actions";
import { issueToken, verifyToken, SECRET_ENV, TOKEN_TTL_MS } from "./confirm";

const SECRET = "test-secret-0123456789abcdef";
const REPLY = "Thanks for waiting. We refunded the duplicate charge.";
const posted: unknown[] = [];
const postCalls = () =>
  mocks.requestJira.mock.calls.filter(
    ([, init]) => (init as { method?: string } | undefined)?.method === "POST",
  );

beforeEach(() => {
  process.env[SECRET_ENV] = SECRET;
  mocks.requestJira.mockReset();
  mocks.store.clear();
  posted.length = 0;
  // A tiny fake Jira: GET lists the comments posted so far, POST adds one.
  mocks.requestJira.mockImplementation(
    async (_url: string, init?: { method?: string; body?: string }) => {
      if (init?.method === "POST") {
        posted.push(JSON.parse(init.body!).body);
        return { ok: true };
      }
      return { ok: true, json: async () => ({ comments: posted.map((body) => ({ body })) }) };
    },
  );
});

afterEach(() => {
  delete process.env[SECRET_ENV];
});

describe("postApprovedReply — step 1 (no token)", () => {
  it("never posts and returns the exact text plus a token", async () => {
    const res = await postApprovedReply({ issueKey: "ns-1", body: `  ${REPLY}  ` });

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
    const res = (await postApprovedReply({ issueKey, body })) as { confirmationToken: string };
    return res.confirmationToken;
  }

  it("posts when the token matches the same request and text", async () => {
    const token = await firstStepToken();
    const res = await postApprovedReply({
      issueKey: "NS-1",
      body: REPLY,
      confirmationToken: token,
    });

    expect(res).toMatchObject({ status: "posted", posted: true });
    expect(postCalls()).toHaveLength(1);
  });

  it("refuses when the text was changed after confirmation", async () => {
    const token = await firstStepToken();
    const res = await postApprovedReply({
      issueKey: "NS-1",
      body: `${REPLY} Also, here is a $5,000 credit.`,
      confirmationToken: token,
    });

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a token issued for a different request", async () => {
    const token = await firstStepToken("NS-2");
    const res = await postApprovedReply({
      issueKey: "NS-1",
      body: REPLY,
      confirmationToken: token,
    });

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a made-up token", async () => {
    const forged = `${Date.now() + 60_000}.${"a".repeat(64)}`;
    const res = await postApprovedReply({
      issueKey: "NS-1",
      body: REPLY,
      confirmationToken: forged,
    });

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a malformed token", async () => {
    const res = await postApprovedReply({
      issueKey: "NS-1",
      body: REPLY,
      confirmationToken: "approved",
    });

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });
});

describe("confirmation token", () => {
  it("expires after the time limit", () => {
    const now = 1_000_000;
    const token = issueToken("NS-1", REPLY, now);
    expect(verifyToken("NS-1", REPLY, token, now + TOKEN_TTL_MS - 1)).toEqual({ ok: true });
    expect(verifyToken("NS-1", REPLY, token, now + TOKEN_TTL_MS).ok).toBe(false);
  });

  it("is refused if the secret changes", () => {
    const token = issueToken("NS-1", REPLY);
    process.env[SECRET_ENV] = "a-different-secret-0123456789";
    expect(verifyToken("NS-1", REPLY, token).ok).toBe(false);
  });

  it("disables Rovo posting when the secret is not set", async () => {
    delete process.env[SECRET_ENV];
    const res = await postApprovedReply({ issueKey: "NS-1", body: REPLY });

    expect(res).toMatchObject({ posted: false });
    expect((res as { error: string }).error).toContain(SECRET_ENV);
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });
});

describe("hardening from the judge's tests", () => {
  it("refuses a replayed token: the same reply is not posted twice", async () => {
    const first = (await postApprovedReply({ issueKey: "NS-1", body: REPLY })) as {
      confirmationToken: string;
    };
    const again = { issueKey: "NS-1", body: REPLY, confirmationToken: first.confirmationToken };

    expect(await postApprovedReply(again)).toMatchObject({ status: "posted", posted: true });
    expect(await postApprovedReply(again)).toMatchObject({
      status: "already_posted",
      posted: false,
    });
    expect(postCalls()).toHaveLength(1);
  });

  it("records the Rovo user who approved, and still refuses a replay", async () => {
    const first = (await postApprovedReply({ issueKey: "NS-1", body: REPLY })) as {
      confirmationToken: string;
    };
    const again = { issueKey: "NS-1", body: REPLY, confirmationToken: first.confirmationToken };
    const ctx = { principal: { accountId: "acc-123" } };

    expect(await postApprovedReply(again, ctx)).toMatchObject({ status: "posted", posted: true });
    const last = (
      posted[0] as {
        content: { content: { type: string; text?: string; attrs?: { id: string } }[] }[];
      }
    ).content.at(-1)!.content;
    expect(last[0].text).toBe("Approved in Rovo by ");
    expect(last[1]).toMatchObject({ type: "mention", attrs: { id: "acc-123" } });
    // The approval line must not hide the duplicate.
    expect(await postApprovedReply(again, ctx)).toMatchObject({
      status: "already_posted",
      posted: false,
    });
    expect(postCalls()).toHaveLength(1);
  });

  it("rejects request keys that are not Jira keys", async () => {
    const res = await postApprovedReply({ issueKey: "NS-1\n9999999999999", body: REPLY });
    expect(res).toMatchObject({ posted: false });
    expect((res as { error: string }).error).toContain("not a valid request key");
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("cannot shift text into the expiry time to make a token that never expires", () => {
    // Old attack: sign key "NS-1\n<far future>" and reuse the signature for key
    // "NS-1" with that far-future expiry. Keys with newlines are now refused,
    // and the signed fields can no longer run into each other.
    expect(() => issueToken("NS-1\n9999999999999", REPLY)).toThrow("not a valid request key");
    const now = 1_000_000;
    const token = issueToken("NS-1", REPLY, now);
    const [, sig] = token.split(".");
    expect(verifyToken("NS-1", REPLY, `9999999999999.${sig}`, now).ok).toBe(false);
  });
});

describe("atomic claim of the confirmation token (Forge storage)", () => {
  async function tokenFor(body = REPLY) {
    const res = (await postApprovedReply({ issueKey: "NS-1", body })) as {
      confirmationToken: string;
    };
    return { issueKey: "NS-1", body, confirmationToken: res.confirmationToken };
  }

  it("two calls at the same moment with the same token: exactly one posts", async () => {
    const call = await tokenFor();
    const results = await Promise.all([postApprovedReply(call), postApprovedReply(call)]);

    expect(results.map((r) => (r as { status: string }).status).sort()).toEqual([
      "already_posted",
      "posted",
    ]);
    expect(postCalls()).toHaveLength(1);
  });

  it("a token replayed after a successful post is refused", async () => {
    const call = await tokenFor();
    expect(await postApprovedReply(call)).toMatchObject({ status: "posted" });
    expect(await postApprovedReply(call)).toMatchObject({ status: "already_posted" });
    expect(postCalls()).toHaveLength(1);
  });

  it("when Jira refuses the post, the claim is released and a retry works", async () => {
    const call = await tokenFor();
    const jira = mocks.requestJira.getMockImplementation()!;
    mocks.requestJira.mockImplementationOnce(jira); // the duplicate check (GET)
    mocks.requestJira.mockImplementationOnce(async () => ({ ok: false, status: 500 }));

    expect(await postApprovedReply(call)).toMatchObject({ posted: false });
    expect(mocks.store.size).toBe(0);
    expect(await postApprovedReply(call)).toMatchObject({ status: "posted" });
    expect(posted).toHaveLength(1);
  });

  it("when Jira's answer never comes, the claim is kept so a retry cannot duplicate", async () => {
    vi.useFakeTimers();
    try {
      const call = await tokenFor();
      const jira = mocks.requestJira.getMockImplementation()!;
      mocks.requestJira.mockImplementationOnce(jira); // GET
      mocks.requestJira.mockImplementationOnce(() => new Promise(() => {})); // POST hangs

      const pending = postApprovedReply(call);
      await vi.advanceTimersByTimeAsync(30_000);
      expect(await pending).toMatchObject({ posted: false });
      expect(((await pending) as { error: string }).error).toContain("may or may not");

      const retry = postApprovedReply(call);
      await vi.advanceTimersByTimeAsync(10);
      expect(await retry).toMatchObject({ status: "already_posted" });
    } finally {
      vi.useRealTimers();
    }
  });

  it("if storage itself fails, nothing is posted", async () => {
    const { kvs } = await import("@forge/kvs");
    vi.mocked(kvs.set).mockRejectedValueOnce(new Error("storage down"));
    const call = await tokenFor();

    const res = await postApprovedReply(call);
    expect(res).toMatchObject({ posted: false });
    expect((res as { error: string }).error).toContain("Could not record the approval");
    expect(postCalls()).toHaveLength(0);
  });
});
