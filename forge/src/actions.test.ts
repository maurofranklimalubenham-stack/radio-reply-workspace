/**
 * Tests for the Rovo post-approved-reply two-step confirmation.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mocks = vi.hoisted(() => ({ requestJira: vi.fn() }));

vi.mock("@forge/llm", () => ({ chat: vi.fn() }));
vi.mock("@forge/api", () => ({
  default: { asApp: () => ({ requestJira: mocks.requestJira }) },
  route: (strings: TemplateStringsArray, ...values: unknown[]) =>
    String.raw({ raw: strings }, ...values),
}));

import { postApprovedReply } from "./actions";
import { issueToken, verifyToken, SECRET_ENV, TOKEN_TTL_MS } from "./confirm";

const SECRET = "test-secret-0123456789abcdef";
const REPLY = "Thanks for waiting. We refunded the duplicate charge.";

beforeEach(() => {
  process.env[SECRET_ENV] = SECRET;
  mocks.requestJira.mockReset();
  mocks.requestJira.mockResolvedValue({ ok: true });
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
    const res = await postApprovedReply({ issueKey: "NS-1", body: REPLY, confirmationToken: token });

    expect(res).toMatchObject({ status: "posted", posted: true });
    expect(mocks.requestJira).toHaveBeenCalledTimes(1);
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
    const res = await postApprovedReply({ issueKey: "NS-1", body: REPLY, confirmationToken: token });

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a made-up token", async () => {
    const forged = `${Date.now() + 60_000}.${"a".repeat(64)}`;
    const res = await postApprovedReply({ issueKey: "NS-1", body: REPLY, confirmationToken: forged });

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });

  it("refuses a malformed token", async () => {
    const res = await postApprovedReply({ issueKey: "NS-1", body: REPLY, confirmationToken: "approved" });

    expect(res).toMatchObject({ status: "refused", posted: false });
    expect(mocks.requestJira).not.toHaveBeenCalled();
  });
});

describe("confirmation token", () => {
  it("expires after the time limit", () => {
    const now = 1_000_000;
    const token = issueToken("NS-1", REPLY, now);
    expect(verifyToken("NS-1", REPLY, token, now + TOKEN_TTL_MS - 1)).toEqual({ ok: true });
    expect(verifyToken("NS-1", REPLY, token, now + TOKEN_TTL_MS + 1).ok).toBe(false);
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
