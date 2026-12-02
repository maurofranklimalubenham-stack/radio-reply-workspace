import { analyseRequest } from "./analysis";
import { kvs } from "@forge/kvs";
import { OutcomeUnknownError, postReply, hasCommentWithText, type Visibility } from "./jira";
import { issueToken, verifyToken } from "./confirm";

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Storage key for a used confirmation token: its signature (64 hex characters). */
const claimKey = (token: string) => `posted:${token.trim().split(".")[1]}`;

/**
 * Atomically records that a token is being used. Forge storage's
 * FAIL_IF_EXISTS policy refuses to overwrite an existing key, so when calls
 * race only one succeeds. The claim outlives the token (15 minutes), so an
 * expired token is refused before its claim disappears.
 *
 * Returns:
 *  - "claimed": this call owns the token.
 *  - "taken": another call already claimed it.
 *  - "unknown": the KVS write threw and we cannot tell if the key exists
 *    (storage error, not a key conflict). Nothing should be posted.
 */
async function claimToken(
  token: string,
  issueKey: string,
): Promise<"claimed" | "taken" | "unknown"> {
  const key = claimKey(token);
  try {
    await kvs.set(
      key,
      { issueKey, at: Date.now() },
      { keyPolicy: "FAIL_IF_EXISTS", ttl: { value: 1, unit: "HOURS" } },
    );
    return "claimed";
  } catch (e) {
    const existing = await kvs.get(key);
    if (existing !== undefined) return "taken";
    // KVS threw for a reason other than key conflict: we cannot tell whether
    // the write succeeded. Return "unknown" so the caller can surface this.
    console.warn("claimToken: KVS error (not a key conflict):", errorMessage(e));
    return "unknown";
  }
}

async function releaseToken(token: string): Promise<void> {
  try {
    await kvs.delete(claimKey(token));
  } catch {
    // Best effort: if this fails the user asks for a new token instead.
  }
}

/** Rovo action "analyse-issue". */
export async function analyseIssue(payload: { issueKey?: string }) {
  const issueKey = payload.issueKey?.trim().toUpperCase();
  if (!issueKey) return { error: "Please give a request key, for example NS-1." };
  try {
    return await analyseRequest(issueKey);
  } catch (e) {
    return { error: errorMessage(e) };
  }
}

/**
 * Rovo action "post-approved-reply", in two steps (see confirm.ts).
 * Without a token it never posts: it returns the exact text to show the user
 * and a confirmation token. With a valid token for that same text and the same
 * visibility (internal note or reply to the customer) it posts.
 */
export async function postApprovedReply(
  payload: {
    issueKey?: string;
    body?: string;
    visibility?: string;
    confirmationToken?: string;
  },
  // Forge passes the invocation context second; principal is the Rovo user.
  context?: { principal?: { accountId?: string } },
) {
  const issueKey = payload.issueKey?.trim().toUpperCase();
  const body = payload.body?.trim();
  if (!issueKey || !body) return { error: "A request key and the reply text are both required." };
  const visibility = payload.visibility?.trim().toLowerCase();
  if (visibility !== "internal" && visibility !== "public") {
    return {
      posted: false,
      error:
        'Say who should see the reply: visibility "internal" (a note only agents see) or "public" (a reply the customer sees).',
    };
  }
  const where = visibility === "internal" ? "an internal note" : "a reply to the customer";

  try {
    if (!payload.confirmationToken) {
      return {
        status: "confirmation_required",
        posted: false,
        issueKey,
        visibility,
        replyToConfirm: body,
        confirmationToken: issueToken(issueKey, body, visibility),
        message:
          `Nothing was posted. Show the user this exact text, say it will be posted as ${where}, and ask them to approve it. ` +
          "Only if they approve, call post-approved-reply again with the same body, the same visibility and this confirmationToken. " +
          "If they change the text or the visibility, call it again without a token to get a new one.",
      };
    }

    const check = verifyToken(issueKey, body, visibility, payload.confirmationToken);
    if (!check.ok) {
      return {
        status: "refused",
        posted: false,
        error: `${check.reason} Nothing was posted. Call post-approved-reply without a token to show the user the text again.`,
      };
    }

    const alreadyPosted = {
      status: "already_posted",
      posted: false,
      message: `This reply was already posted on ${issueKey}. Nothing was posted again.`,
    };

    // A token can be presented more than once while it is valid. Claim it
    // atomically first: of several calls with the same token, even at the same
    // moment, only one gets past this line.
    const claim = await claimToken(payload.confirmationToken, issueKey);
    if (claim === "taken") return alreadyPosted;
    if (claim === "unknown") {
      return {
        status: "approval_status_unknown",
        posted: false,
        error:
          "The approval status is unknown due to a storage error. " +
          `Check ${issueKey} before retrying to avoid a duplicate.`,
      };
    }

    // Visibility-aware duplicate check: two different tokens cannot post the
    // same text with the same visibility twice.
    const duplicate = await hasCommentWithText(issueKey, body, visibility as Visibility);
    if (duplicate) return alreadyPosted;

    try {
      // Record who approved in Rovo, like the panel does; no line if Forge gives no user.
      await postReply(issueKey, body, {
        approverAccountId: context?.principal?.accountId,
        approvalLabel: "Approved in Rovo by ",
        visibility: visibility as Visibility,
      });
    } catch (e) {
      // On a definite 4xx failure Jira clearly did not post: release the claim
      // so the user can try again with the same token.
      // On 5xx, timeout or network error the outcome is unknown: KEEP the claim
      // so a retry cannot risk a duplicate.
      if (!(e instanceof OutcomeUnknownError)) {
        const msg = errorMessage(e);
        const isDefiniteFailure = /\b4\d{2}\b/.test(msg);
        if (isDefiniteFailure) await releaseToken(payload.confirmationToken);
      }
      throw e;
    }
    return {
      status: "posted",
      posted: true,
      visibility,
      message: `The approved text was posted on ${issueKey} as ${where}.`,
    };
  } catch (e) {
    return { posted: false, error: errorMessage(e) };
  }
}
