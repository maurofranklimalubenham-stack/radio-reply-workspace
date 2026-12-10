import Resolver from "@forge/resolver";
import { analyseRequest } from "./analysis";
import {
  applyTriage,
  hasCommentWithText,
  postReply,
  undoTriage,
  VISIBILITIES,
  TRIAGE_CATEGORIES,
  currentUserCanApproveReply,
  type TriageChange,
  type TriageCategory,
  type Visibility,
} from "./jira";
import type { AnalysisResult } from "./ai";
import { decideMcpApproval, getMcpApproval as readMcpApproval } from "./mcp-approval";

const resolver = new Resolver();

const issueKeyOf = (context: unknown) => {
  const key = (context as { extension?: { issue?: { key?: string } } }).extension?.issue?.key;
  if (!key) throw new Error("No request in context.");
  return key;
};

const accountIdOf = (context: unknown) => (context as { accountId?: string }).accountId;

/**
 * Every write below runs as the app (asApp), which bypasses Jira's own
 * permission check. So each one first confirms, as the signed-in user, that
 * they are a JSM agent who can comment on this request. Opening the panel is
 * not proof of that.
 */
async function requireAgent(context: unknown, issueKey: string, action: string) {
  if (!accountIdOf(context)) {
    throw new Error(`Jira could not identify the current user. Nothing was ${action}.`);
  }
  if (!(await currentUserCanApproveReply(issueKey))) {
    throw new Error(
      `Only a Jira Service Management agent with comment permission can do this. Nothing was ${action}.`,
    );
  }
}

/**
 * The panel is for JSM agents. Decide that on the server before analysing, so
 * a non-agent who can open the request gets an explanation instead of a draft,
 * and no LLM call is made for them. A failed permission check is an error,
 * never an allow.
 */
resolver.define("analyse", async ({ context }) => {
  const issueKey = issueKeyOf(context);
  if (!accountIdOf(context)) {
    throw new Error("Jira could not identify the current user. Sign in again and reload.");
  }
  if (!(await currentUserCanApproveReply(issueKey))) {
    return { access: "no-agent" as const, issueKey };
  }
  return analyseRequest(issueKey);
});

resolver.define("postReply", async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const { body, visibility = "internal" } = payload as { body: string; visibility?: string };
  if (!VISIBILITIES.includes(visibility as Visibility)) throw new Error("Unknown visibility.");
  await requireAgent(context, issueKey, "posted");
  // The agent who clicked the button — recorded on the comment.
  const approver = (context as { accountId?: string }).accountId;
  // Makes "Try again" safe after a timeout: if Jira did save the earlier
  // attempt (same text, same visibility), don't post it a second time.
  if (body?.trim() && (await hasCommentWithText(issueKey, body, visibility as Visibility))) {
    return { ok: true, alreadyPosted: true, visibility };
  }
  await postReply(issueKey, body, {
    approverAccountId: approver,
    visibility: visibility as Visibility,
  });
  return { ok: true, alreadyPosted: false, visibility };
});

const URGENCIES = new Set(["low", "medium", "high", "urgent"]);
const CATEGORIES = new Set(TRIAGE_CATEGORIES);

resolver.define("applyTriage", async ({ payload, context }) => {
  const { urgency, category } = payload as { urgency: string; category?: string };
  if (!URGENCIES.has(urgency)) throw new Error("Unknown urgency.");
  const safeCategory = (
    CATEGORIES.has(category as TriageCategory) ? category : "other"
  ) as TriageCategory;
  const issueKey = issueKeyOf(context);
  await requireAgent(context, issueKey, "changed");
  return applyTriage(issueKey, urgency as AnalysisResult["urgency"], safeCategory);
});

resolver.define("undoTriage", async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  await requireAgent(context, issueKey, "changed");
  const change = await undoTriage(issueKey, payload as TriageChange);
  return { ok: true, change };
});

resolver.define("getMcpApproval", async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const pending = await readMcpApproval(issueKey);
  // An explicit status: the panel must never read "no approval" as a status it can't name.
  if (!pending) return { status: "none" as const };
  const accountId = accountIdOf(context);
  if (!accountId || !(await currentUserCanApproveReply(issueKey))) {
    return { status: "unavailable" as const };
  }
  return pending;
});

resolver.define("decideMcpApproval", async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const accountId = accountIdOf(context);
  const { approvalId, decision } = payload as { approvalId?: string; decision?: string };
  if (!accountId)
    throw new Error("Jira could not identify the current user. No approval was recorded.");
  if (!approvalId) throw new Error("Refresh the panel and select an active MCP approval.");
  if (decision !== "approved" && decision !== "rejected")
    throw new Error("Unknown approval decision.");
  if (!(await currentUserCanApproveReply(issueKey))) {
    throw new Error(
      "Only a Jira Service Management agent with comment permission can approve this reply.",
    );
  }
  const result = await decideMcpApproval({ issueKey, approvalId, accountId, decision });
  return { status: result.decision, issueKey };
});

export const handler = resolver.getDefinitions();
