/**
 * Two-step confirmation for the Rovo "post-approved-reply" action.
 *
 * Step 1: the action is called without a token. It posts nothing and returns a
 * confirmation token bound to the request key, the exact reply text, the
 * visibility and the Atlassian account of the Rovo user who asked for it.
 * Step 2: after the user approves that exact text, the action is called again
 * with the same text and the token. Any change to the text, a different
 * request, a different visibility, a different user, an expired token or a
 * forged token is refused.
 *
 * The token is an HMAC signed with a secret kept in a Forge environment
 * variable, so the agent cannot forge a token or change the text after step 1.
 * Binding the token to the user's account means a token issued in one user's
 * Rovo session cannot be used to post from another user's session, and the
 * "Approved in Rovo by" line names the user the token was issued to.
 * The token still does NOT prove that a person clicked approve: step 1 returns
 * it to the agent, which could call step 2 straight away. Human approval comes
 * from the agent's instructions and Rovo's own confirmation before a CREATE
 * action runs. What the token guarantees is that the text posted is exactly
 * the text returned in step 1, for the same request, audience and user, within
 * the time limit.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { VISIBILITIES, type Visibility } from "./jira";

export const TOKEN_TTL_MS = 15 * 60 * 1000;
export const SECRET_ENV = "SUPPORTPILOT_CONFIRM_SECRET";

function getSecret(): string {
  const secret = process.env[SECRET_ENV];
  if (!secret || secret.length < 16) {
    throw new Error(
      `Posting from Rovo is disabled: the ${SECRET_ENV} variable is not set. Use the SupportPilot Copilot panel instead.`,
    );
  }
  return secret;
}

/** Jira issue keys: project key (letter, then letters/digits/underscore), dash, number. */
export const ISSUE_KEY_PATTERN = /^[A-Z][A-Z0-9_]*-\d+$/;

function normalise(issueKey: string, body: string, visibility: string, accountId: string) {
  const account = accountId.trim();
  if (!account) throw new Error("Posting from Rovo needs a signed-in Atlassian user.");
  const key = issueKey.trim().toUpperCase();
  if (!ISSUE_KEY_PATTERN.test(key)) throw new Error(`"${issueKey}" is not a valid request key.`);
  if (!VISIBILITIES.includes(visibility as Visibility)) {
    throw new Error(`Visibility must be "internal" or "public", not "${visibility}".`);
  }
  return { key, text: body.trim(), visibility: visibility as Visibility, account };
}

function sign(
  n: { key: string; text: string; visibility: Visibility; account: string },
  expiresAt: number,
  secret: string,
): string {
  // JSON keeps the fields unambiguous: no separator inside one field can shift
  // text into another (for example into the expiry time). The visibility is
  // signed too, so an approved internal note cannot be posted to the customer,
  // and so is the account, so another user cannot reuse the token.
  return createHmac("sha256", secret)
    .update(JSON.stringify([n.key, expiresAt, n.text, n.visibility, n.account]))
    .digest("hex");
}

export function issueToken(
  issueKey: string,
  body: string,
  visibility: string,
  accountId: string,
  now = Date.now(),
): string {
  const n = normalise(issueKey, body, visibility, accountId);
  const expiresAt = now + TOKEN_TTL_MS;
  return `${expiresAt}.${sign(n, expiresAt, getSecret())}`;
}

export type TokenCheck = { ok: true } | { ok: false; reason: string };

export function verifyToken(
  issueKey: string,
  body: string,
  visibility: string,
  accountId: string,
  token: string,
  now = Date.now(),
): TokenCheck {
  const n = normalise(issueKey, body, visibility, accountId);
  const match = /^(\d+)\.([0-9a-f]{64})$/.exec(token.trim());
  if (!match) return { ok: false, reason: "The confirmation token is not valid." };
  const expiresAt = Number(match[1]);
  if (now >= expiresAt) return { ok: false, reason: "The confirmation token has expired." };
  const expected = Buffer.from(sign(n, expiresAt, getSecret()), "hex");
  const given = Buffer.from(match[2], "hex");
  if (!timingSafeEqual(expected, given)) {
    return {
      ok: false,
      reason:
        "The reply text, request, visibility or user does not match what was shown when the token was issued.",
    };
  }
  return { ok: true };
}
