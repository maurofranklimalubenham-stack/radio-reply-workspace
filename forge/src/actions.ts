import { analyseRequest } from "./analysis";
import { hasCommentWithText, postReply } from "./jira";
import { issueToken, verifyToken } from "./confirm";

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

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
 * and a confirmation token. With a valid token for that same text it posts.
 */
export async function postApprovedReply(
  payload: {
    issueKey?: string;
    body?: string;
    confirmationToken?: string;
  },
  // Forge passes the invocation context second; principal is the Rovo user.
  context?: { principal?: { accountId?: string } },
) {
  const issueKey = payload.issueKey?.trim().toUpperCase();
  const body = payload.body?.trim();
  if (!issueKey || !body) return { error: "A request key and the reply text are both required." };

  try {
    if (!payload.confirmationToken) {
      return {
        status: "confirmation_required",
        posted: false,
        issueKey,
        replyToConfirm: body,
        confirmationToken: issueToken(issueKey, body),
        message:
          "Nothing was posted. Show the user this exact reply and ask them to approve it. " +
          "Only if they approve, call post-approved-reply again with the same body and this confirmationToken. " +
          "If they change the text, call it again without a token to get a new one.",
      };
    }

    const check = verifyToken(issueKey, body, payload.confirmationToken);
    if (!check.ok) {
      return {
        status: "refused",
        posted: false,
        error: `${check.reason} Nothing was posted. Call post-approved-reply without a token to show the user the text again.`,
      };
    }

    // A token can be presented more than once while it is valid; refuse to post
    // the same text twice on the same request.
    if (await hasCommentWithText(issueKey, body)) {
      return {
        status: "already_posted",
        posted: false,
        message: `This exact reply is already on ${issueKey}. Nothing was posted again.`,
      };
    }

    // Record who approved in Rovo, like the panel does; no line if Forge gives no user.
    await postReply(issueKey, body, context?.principal?.accountId, "Approved in Rovo by ");
    return {
      status: "posted",
      posted: true,
      message: `The approved reply was posted on ${issueKey}.`,
    };
  } catch (e) {
    return { posted: false, error: errorMessage(e) };
  }
}
