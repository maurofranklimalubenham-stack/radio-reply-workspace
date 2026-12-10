import { analyseRequest } from "./analysis";
import { kvs } from "@forge/kvs";
import {
  OutcomeUnknownError,
  postReply,
  hasCommentWithText,
  currentUserCanApproveReply,
  VISIBILITIES,
  MAX_REPLY_CHARS,
  type Visibility,
} from "./jira";
import { issueToken, verifyToken, ISSUE_KEY_PATTERN } from "./confirm";
import {
  claimMcpPublication,
  completeMcpPublication,
  createMcpApproval,
  releaseMcpPublicationClaim,
} from "./mcp-approval";

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

type ActionContext = {
  principal?: { accountId?: string };
};

const principalAccountId = (context?: ActionContext) => context?.principal?.accountId;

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
  if (!issueKey || !ISSUE_KEY_PATTERN.test(issueKey)) {
    return { error: "Please give a valid Jira request key, for example NS-1." };
  }
  try {
    return await analyseRequest(issueKey);
  } catch (e) {
    return { error: errorMessage(e) };
  }
}

/**
 * MCP step 1: save a proposed reply for review in the Jira issue panel. This
 * action never writes a Jira comment.
 */
export async function requestReplyApproval(
  payload: { issueKey?: string; body?: string; visibility?: string },
  context?: ActionContext,
) {
  const issueKey = payload.issueKey?.trim().toUpperCase();
  const body = payload.body?.trim();
  const accountId = principalAccountId(context);
  if (!issueKey || !ISSUE_KEY_PATTERN.test(issueKey)) {
    return {
      status: "refused",
      posted: false,
      error: "Give a valid Jira request key, for example IT-17.",
    };
  }
  if (!body) return { status: "refused", posted: false, error: "The proposed reply is empty." };
  if (body.length > MAX_REPLY_CHARS) {
    return {
      status: "refused",
      posted: false,
      error: "The proposed reply is too long for a Jira comment.",
    };
  }
  if (!VISIBILITIES.includes(payload.visibility as Visibility)) {
    return { status: "refused", posted: false, error: "Choose visibility internal or public." };
  }
  if (!accountId) {
    return {
      status: "refused",
      posted: false,
      error: "Atlassian could not identify the MCP user. Nothing was saved.",
    };
  }

  try {
    if (!(await currentUserCanApproveReply(issueKey))) {
      return {
        status: "refused",
        posted: false,
        error: "Only a Jira Service Management agent with comment permission can request approval.",
      };
    }
    const pending = await createMcpApproval({
      issueKey,
      body,
      visibility: payload.visibility as Visibility,
      requestedBy: accountId,
    });
    return {
      status: "approval_required",
      posted: false,
      approvalId: pending.id,
      issueKey: pending.issueKey,
      visibility: pending.visibility,
      expiresAt: pending.expiresAt,
      message:
        "Nothing was posted. Open this Jira request, review the exact text and audience in the SupportPilot Copilot panel, and approve or reject it there. Only the approving Jira agent can publish it from this MCP client.",
    };
  } catch (e) {
    return { status: "refused", posted: false, error: errorMessage(e) };
  }
}

/**
 * MCP step 2: publish only a reply already approved in the Jira issue panel.
 */
export async function publishMcpApprovedReply(
  payload: { approvalId?: string },
  context?: ActionContext,
) {
  const approvalId = payload.approvalId?.trim();
  const accountId = principalAccountId(context);
  if (!approvalId)
    return {
      status: "refused",
      posted: false,
      error: "Give the approval ID shown by the request step.",
    };
  if (!accountId)
    return {
      status: "refused",
      posted: false,
      error: "Atlassian could not identify the MCP user. Nothing was posted.",
    };

  try {
    const claim = await claimMcpPublication(approvalId, accountId);
    if (claim.status === "completed") {
      return {
        status: claim.result.outcome === "posted" ? "already_published" : "already_exists",
        posted: false,
        issueKey: claim.pending.issueKey,
        message: "This approved reply has already been handled. Nothing was posted again.",
      };
    }
    if (claim.status === "uncertain") {
      return {
        status: "publication_unknown",
        posted: false,
        error:
          "A publish attempt is already in progress or has an uncertain result. Check the Jira request before doing anything else.",
      };
    }
    const pending = claim.pending;

    let isAuthorizedAgent = false;
    try {
      isAuthorizedAgent = await currentUserCanApproveReply(pending.issueKey);
    } catch (e) {
      await releaseMcpPublicationClaim(approvalId);
      return { status: "not_posted", posted: false, error: errorMessage(e) };
    }
    if (!isAuthorizedAgent) {
      await releaseMcpPublicationClaim(approvalId);
      return {
        status: "refused",
        posted: false,
        error:
          "The current Atlassian user is no longer an authorized JSM agent. Nothing was posted.",
      };
    }

    // Check for an existing matching comment after the approval claim, so a
    // different MCP user cannot use this action to inspect comments.
    try {
      if (await hasCommentWithText(pending.issueKey, pending.body, pending.visibility)) {
        await completeMcpPublication(approvalId, "already_exists");
        return {
          status: "already_exists",
          posted: false,
          issueKey: pending.issueKey,
          message:
            "A comment with this exact text and visibility is already on the request; nothing was posted again.",
        };
      }
    } catch (e) {
      await releaseMcpPublicationClaim(approvalId);
      return { status: "not_posted", posted: false, error: errorMessage(e) };
    }

    try {
      // Jira's user permission was checked above; asApp preserves the existing
      // SupportPilot AI author identity after an explicit panel approval.
      await postReply(claim.pending.issueKey, claim.pending.body, {
        approverAccountId: accountId,
        approvalLabel: "Approved through SupportPilot MCP by ",
        visibility: claim.pending.visibility,
      });
      await completeMcpPublication(approvalId, "posted");
      return {
        status: "posted",
        posted: true,
        issueKey: claim.pending.issueKey,
        visibility: claim.pending.visibility,
        message:
          "The exact reply approved in Jira was posted. No further post will be made for this approval.",
      };
    } catch (e) {
      const reason = errorMessage(e);
      const httpStatus = /API (\d{3})/.exec(reason)?.[1];
      const definiteFailure =
        httpStatus !== undefined && Number(httpStatus) >= 400 && Number(httpStatus) < 500;
      if (definiteFailure && !(e instanceof OutcomeUnknownError)) {
        await releaseMcpPublicationClaim(approvalId);
        return { status: "not_posted", posted: false, error: reason };
      }
      return {
        status: "publication_unknown",
        posted: false,
        error:
          "Jira did not confirm whether the reply was posted. Check the request before retrying; this approval is locked against duplicate posting.",
      };
    }
  } catch (e) {
    return { status: "refused", posted: false, error: errorMessage(e) };
  }
}

/**
 * Rovo action "post-approved-reply", in two steps (see confirm.ts).
 * Without a token it never posts: it returns the exact text to show the user
 * and a confirmation token. With a valid token for that same text, the same
 * visibility (internal note or reply to the customer) and the same Rovo user
 * it posts. Without a signed-in user it refuses both steps.
 */
export async function postApprovedReply(
  payload: {
    issueKey?: string;
    body?: string;
    visibility?: string;
    confirmationToken?: string;
  },
  // Forge passes the invocation context second; principal is the Rovo user.
  context?: ActionContext,
) {
  const accountId = principalAccountId(context)?.trim();
  if (!accountId) {
    return {
      status: "refused",
      posted: false,
      error:
        "Posting from Rovo needs a signed-in Atlassian user, so the approval can be tied to them. Nothing was posted.",
    };
  }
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
        confirmationToken: issueToken(issueKey, body, visibility, accountId),
        message:
          `Nothing was posted. Show the user this exact text, say it will be posted as ${where}, and ask them to approve it. ` +
          "Only if they approve, call post-approved-reply again with the same body, the same visibility and this confirmationToken. " +
          "If they change the text or the visibility, call it again without a token to get a new one.",
      };
    }

    const check = verifyToken(issueKey, body, visibility, accountId, payload.confirmationToken);
    if (!check.ok) {
      return {
        status: "refused",
        posted: false,
        error: `${check.reason} Nothing was posted. Call post-approved-reply without a token to show the user the text again.`,
      };
    }

    // The token proves this user approved this exact text, not that they are
    // an agent. The post below runs as the app, so check that here.
    if (!(await currentUserCanApproveReply(issueKey))) {
      return {
        status: "refused",
        posted: false,
        error:
          "Only a Jira Service Management agent with comment permission can post a reply. Nothing was posted.",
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
      // Record who approved in Rovo, like the panel does: the user the token was issued to.
      await postReply(issueKey, body, {
        approverAccountId: accountId,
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
