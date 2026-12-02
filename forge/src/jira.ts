import api, { route } from "@forge/api";
import { analyse } from "./ai";
import type { AnalysisResult } from "./ai";
import { withTimeout } from "./util";

type AdfNode = { type?: string; text?: string; content?: AdfNode[] };

/** Flattens any Atlassian Document Format node into plain text. */
export function adfToText(node: AdfNode | null | undefined): string {
  if (!node) return "";
  if (typeof node.text === "string") return node.text;
  const parts = (node.content ?? []).map(adfToText);
  const block = node.type === "paragraph" || node.type === "heading" || node.type === "listItem";
  return parts
    .join(block ? "" : " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface IssueResponse {
  key: string;
  fields: {
    summary: string;
    description: AdfNode | null;
    reporter: { accountId: string; displayName: string } | null;
    comment?: { comments: { body: AdfNode; author: { accountId: string } }[] };
  };
}

export async function fetchIssue(issueKey: string): Promise<IssueResponse> {
  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description,comment,reporter`);
  if (!res.ok) throw new Error(`Could not read ${issueKey} (Jira API ${res.status}).`);
  return (await res.json()) as IssueResponse;
}

export async function analyseIssue(
  issueKey: string,
): Promise<AnalysisResult & { issueKey: string }> {
  const issue = await fetchIssue(issueKey);
  return analyseIssueFromData(issue);
}

/** Runs the rules-based analysis on an already-fetched issue object.
 * Used by analyseRequest to avoid a second Jira fetch on the fallback path.
 */
export function analyseIssueFromData(issue: IssueResponse): AnalysisResult & { issueKey: string } {
  const reporter = issue.fields.reporter;
  const customerComments = (issue.fields.comment?.comments ?? [])
    .filter((c) => reporter && c.author?.accountId === reporter.accountId)
    .map((c) => adfToText(c.body))
    .join(" ");
  const text = `${adfToText(issue.fields.description)} ${customerComments}`.trim();
  const result = analyse(issue.fields.summary, text, reporter?.displayName ?? "there");
  return { ...result, issueKey: issue.key };
}

/**
 * Builds the ADF comment body. When the approving agent's accountId is known,
 * a final "Approved by @agent" line records who approved the reply; Jira
 * renders the mention as the agent's current display name, so no user-read
 * scope is needed.
 */
export function buildReplyAdf(
  text: string,
  approverAccountId?: string,
  approvalLabel = "Approved by ",
) {
  const content: Record<string, unknown>[] = text
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean)
    .map((p) => ({ type: "paragraph", content: [{ type: "text", text: p }] }));
  if (approverAccountId) {
    content.push({
      type: "paragraph",
      content: [
        { type: "text", text: approvalLabel, marks: [{ type: "em" }] },
        { type: "mention", attrs: { id: approverAccountId } },
      ],
    });
  }
  return { type: "doc", version: 1, content };
}

/** Jira's comment limit is 32,767 characters; keep room for the approval line. */
export const MAX_REPLY_CHARS = 32_000;

/** A write whose result we never saw: Jira may or may not have saved the comment. */
export class OutcomeUnknownError extends Error {}

/** Time limits for the comment calls; together they fit the 25 s resolver limit. */
export const COMMENT_READ_TIMEOUT_MS = 8_000;
export const COMMENT_WRITE_TIMEOUT_MS = 12_000;

const comparable = (s: string) => s.replace(/\s+/g, " ").trim();

/** The "Approved by @agent" line this app adds: a paragraph starting "Approved" with a mention. */
function isApprovalParagraph(node: AdfNode): boolean {
  const parts = node.content ?? [];
  return (
    node.type === "paragraph" &&
    (parts[0]?.text ?? "").startsWith("Approved ") &&
    parts.some((p) => p.type === "mention")
  );
}

/** Comment text without the approval line, so a reply matches itself however it was approved. */
function replyText(body: AdfNode): string {
  return adfToText({
    ...body,
    content: (body.content ?? []).filter((n) => !isApprovalParagraph(n)),
  });
}

/**
 * True if the request already has a comment with exactly this text
 * (whitespace-insensitive, ignoring the approval line). Used to stop the same
 * approved reply being posted twice, for example by replaying a Rovo
 * confirmation token.
 */
export async function hasCommentWithText(issueKey: string, text: string): Promise<boolean> {
  const res = await withTimeout(
    api
      .asApp()
      .requestJira(route`/rest/api/3/issue/${issueKey}/comment?orderBy=-created&maxResults=100`),
    COMMENT_READ_TIMEOUT_MS,
    `Jira took too long to list the comments on ${issueKey}. Nothing was posted.`,
  );
  if (!res.ok)
    throw new Error(`Could not read the comments on ${issueKey} (Jira API ${res.status}).`);
  const data = (await res.json()) as { comments?: { body: AdfNode }[] };
  const wanted = comparable(text);
  return (data.comments ?? []).some((c) => comparable(replyText(c.body)) === wanted);
}

export async function postReply(
  issueKey: string,
  body: string,
  approverAccountId?: string,
  approvalLabel?: string,
): Promise<void> {
  const text = body.trim();
  if (!text) throw new Error("The reply is empty.");
  if (text.length > MAX_REPLY_CHARS) {
    throw new Error(
      `The reply is too long (${text.length} characters; the limit is ${MAX_REPLY_CHARS}).`,
    );
  }
  const res = await withTimeout(
    api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ body: buildReplyAdf(text, approverAccountId, approvalLabel) }),
    }),
    COMMENT_WRITE_TIMEOUT_MS,
    // Jira may still have saved it: say so, so nobody retries blindly.
    () =>
      new OutcomeUnknownError(
        `Jira did not confirm the reply on ${issueKey} in time. It may or may not have been posted: check the request's comments before trying again.`,
      ),
  );
  if (!res.ok) throw new Error(`Could not post the reply (Jira API ${res.status}).`);
}
