import api, { route, NeedsAuthenticationError } from "@forge/api";
import { analyse } from "./ai";
import type { AnalysisResult, GroundingSource } from "./ai";
import { withTimeout } from "./util";

export type AdfNode = { type?: string; text?: string; content?: AdfNode[] };

export interface IssueComment {
  body: AdfNode;
  author: { accountId: string };
  /** JSM: false for internal notes. Absent outside service projects. */
  jsdPublic?: boolean;
  created?: string;
}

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

export interface IssueResponse {
  key: string;
  fields: {
    summary: string;
    priority?: { name?: string } | null;
    labels?: string[];
    description: AdfNode | null;
    reporter: { accountId: string; displayName: string } | null;
    comment?: {
      comments: IssueComment[];
    };
  };
}

// ---------------------------------------------------------------------------
// Auth helpers
// ---------------------------------------------------------------------------

/**
 * Returns a requester for READ operations (fetchIssue, comment listing,
 * editmeta, KB search). Uses asUser() so the agent only sees what they have
 * permission to see. Falls back to asApp() ONLY when there is no user context
 * (e.g. the Rovo agent path). On 401/403 from asUser(), does NOT fall back —
 * the agent lacks permission, which is the correct behaviour.
 */
async function readAs() {
  try {
    return api.asUser();
  } catch {
    // No user context (Rovo): fall back to app identity for reads.
    return api.asApp();
  }
}

/**
 * Returns a requester for WRITE operations (posting comments, internal notes,
 * editing priority and labels). Always uses asApp() so replies are authored
 * by "SupportPilot AI" and not by the agent's personal account.
 */
function writeAs() {
  return api.asApp();
}

// ---------------------------------------------------------------------------
// Issue fetch
// ---------------------------------------------------------------------------

export async function fetchIssue(issueKey: string): Promise<IssueResponse> {
  const requester = await readAs();
  const res = await requester.requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,reporter,priority,labels`,
  );
  if (!res.ok) throw new Error(`Could not read ${issueKey} (Jira API ${res.status}).`);
  const issue = (await res.json()) as IssueResponse;
  const comments: IssueComment[] = [];
  let startAt = 0;

  while (true) {
    const commentsRes = await requester.requestJira(
      route`/rest/api/3/issue/${issueKey}/comment?startAt=${startAt}&maxResults=100&orderBy=created`,
    );
    if (!commentsRes.ok) {
      throw new Error(
        `Could not read the comments on ${issueKey} (Jira API ${commentsRes.status}).`,
      );
    }
    const page = (await commentsRes.json()) as {
      startAt?: number;
      maxResults?: number;
      total?: number;
      isLast?: boolean;
      comments?: IssueComment[];
    };
    const values = page.comments ?? [];
    comments.push(...values);
    const nextStart = (page.startAt ?? startAt) + values.length;
    const totalReached = typeof page.total === "number" && nextStart >= page.total;
    const unpaginatedShortPage =
      page.total === undefined &&
      page.isLast === undefined &&
      values.length < (page.maxResults ?? 100);
    if (page.isLast === true || values.length === 0 || totalReached || unpaginatedShortPage) {
      break;
    }
    startAt = nextStart;
  }

  comments.sort((a, b) => {
    if (!a.created || !b.created) return 0;
    return Date.parse(a.created) - Date.parse(b.created);
  });
  issue.fields.comment = { comments };
  return issue;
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
export function analyseIssueFromData(
  issue: IssueResponse,
  sources?: GroundingSource[],
): AnalysisResult & { issueKey: string } {
  const reporter = issue.fields.reporter;
  const customerComments = (issue.fields.comment?.comments ?? [])
    .filter((c) => c.jsdPublic !== false && reporter && c.author?.accountId === reporter.accountId)
    .map((c) => adfToText(c.body))
    .join(" ");
  const text = `${adfToText(issue.fields.description)} ${customerComments}`.trim();
  const result = analyse(
    issue.fields.summary,
    text,
    reporter?.displayName ?? "there",
    "friendly",
    sources,
  );
  return { ...result, issueKey: issue.key };
}

// ---------------------------------------------------------------------------
// ADF builder
// ---------------------------------------------------------------------------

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

/** Who sees a posted comment. */
export type Visibility = "internal" | "public";
export const VISIBILITIES: readonly Visibility[] = ["internal", "public"];
/** Legacy Jira Service Management comment property, used to read older comments. */
export const PUBLIC_COMMENT_PROPERTY = "sd.public.comment";

/**
 * An approval must come from a current JSM agent who can add comments to this
 * request. This check deliberately uses asUser() and never falls back to the
 * app identity.
 */
export async function currentUserCanApproveReply(issueKey: string): Promise<boolean> {
  const res = await api
    .asUser()
    .requestJira(
      route`/rest/api/3/mypermissions?issueKey=${issueKey}&permissions=SERVICEDESK_AGENT,ADD_COMMENTS`,
      { headers: { Accept: "application/json" } },
    );
  if (!res.ok) throw new Error(`Could not verify Jira agent permissions (API ${res.status}).`);
  const data = (await res.json()) as {
    permissions?: Record<string, { havePermission?: boolean }>;
  };
  return (
    data.permissions?.SERVICEDESK_AGENT?.havePermission === true &&
    data.permissions?.ADD_COMMENTS?.havePermission === true
  );
}

/** A write whose result we never saw: Jira may or may not have saved the comment. */
export class OutcomeUnknownError extends Error {}

/** Time limits for the comment calls; together they fit the 25 s resolver limit. */
export const COMMENT_READ_TIMEOUT_MS = 8_000;
export const COMMENT_WRITE_TIMEOUT_MS = 12_000;

const comparable = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Comment text without the audit line, so a reply matches after approval.
 * Both labels end with a space before the mention ("Approved by [~accountid:…]");
 * see postReply's approvalLabel and the MCP label in actions.ts.
 */
export function stripApprovalLine(body: string): string {
  return body.replace(
    /\s+Approved (?:in Rovo |through SupportPilot MCP )?by(?:\s+\[[^\]]+\])?\s*$/,
    "",
  );
}

/**
 * True if the request already has a comment with exactly this text
 * (whitespace-insensitive, ignoring the approval line). Used to stop the same
 * approved reply being posted twice, for example by replaying a Rovo
 * confirmation token.
 *
 * READ: uses readAs() — agent sees only what they have permission to see.
 */
export async function hasCommentWithText(
  issueKey: string,
  text: string,
  visibility?: Visibility,
): Promise<boolean> {
  const requester = await readAs();
  const res = await withTimeout(
    requester.requestJira(
      route`/rest/servicedeskapi/request/${issueKey}/comment?start=0&limit=100`,
    ),
    COMMENT_READ_TIMEOUT_MS,
    `Jira took too long to list the comments on ${issueKey}. Nothing was posted.`,
  );
  if (!res.ok)
    throw new Error(`Could not read the comments on ${issueKey} (Jira API ${res.status}).`);
  const data = (await res.json()) as { values?: { body?: string; public?: boolean }[] };
  const wanted = comparable(text);
  return (data.values ?? []).some((c) => {
    if (typeof c.body !== "string" || comparable(stripApprovalLine(c.body)) !== wanted)
      return false;
    if (!visibility) return true;
    // An internal note and a customer reply with the same text are different posts.
    return c.public === (visibility === "public");
  });
}

export interface PostOptions {
  /** Who approved; adds an "Approved by @agent" line. */
  approverAccountId?: string;
  approvalLabel?: string;
  /** "internal" (default): a note agents see; "public": a reply the customer sees. */
  visibility?: Visibility;
}

/**
 * Posts a comment or internal note.
 * WRITE: always uses asApp() so the reply is authored by "SupportPilot AI".
 */
export async function postReply(
  issueKey: string,
  body: string,
  { approverAccountId, approvalLabel = "Approved by ", visibility = "internal" }: PostOptions = {},
): Promise<void> {
  const text = body.trim();
  if (!text) throw new Error("The reply is empty.");
  if (text.length > MAX_REPLY_CHARS) {
    throw new Error(
      `The reply is too long (${text.length} characters; the limit is ${MAX_REPLY_CHARS}).`,
    );
  }
  const expectedPublic = visibility === "public";
  // The JSM request-comment endpoint rejects ADF (400); it renders [~accountid:ID] as a mention.
  const approvalLine = approverAccountId
    ? `\n\n${approvalLabel}[~accountid:${approverAccountId}]`
    : "";
  const res = await withTimeout(
    writeAs().requestJira(route`/rest/servicedeskapi/request/${issueKey}/comment`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        body: `${text}${approvalLine}`,
        public: expectedPublic,
      }),
    }),
    COMMENT_WRITE_TIMEOUT_MS,
    () =>
      new OutcomeUnknownError(
        `Jira did not confirm the reply on ${issueKey} in time. It may or may not have been posted: check the request's comments before trying again.`,
      ),
  );
  if (!res.ok) throw new Error(`Could not post the reply (Jira API ${res.status}).`);
  let posted: { id?: string; public?: boolean };
  try {
    posted = (await res.json()) as { id?: string; public?: boolean };
  } catch {
    throw new OutcomeUnknownError(
      `Jira created the comment on ${issueKey}, but did not return a readable result. Its visibility cannot be confirmed; check the request before retrying.`,
    );
  }
  if (!posted.id || typeof posted.public !== "boolean") {
    throw new OutcomeUnknownError(
      `Jira returned an incomplete result after posting on ${issueKey}. Its visibility cannot be confirmed; check the request before retrying.`,
    );
  }
  if (posted.public !== expectedPublic) {
    throw new OutcomeUnknownError(
      `Jira reported the comment on ${issueKey} as ${posted.public ? "public" : "internal"}, but ${visibility === "internal" ? "an internal note" : "a public reply"} was requested. Do not retry; inspect the request immediately.`,
    );
  }
}

// ---------------------------------------------------------------------------
// Triage write-back: set the suggested priority and add a label, with undo.
// ---------------------------------------------------------------------------

/** Fixed category list the LLM and fallback must use for labels. */
export const TRIAGE_CATEGORIES = [
  "access",
  "billing",
  "network",
  "hardware",
  "software",
  "account",
  "request",
  "other",
] as const;
export type TriageCategory = (typeof TRIAGE_CATEGORIES)[number];

/** "supportpilot-network", "supportpilot-billing", etc. */
export function triageLabel(category: TriageCategory): string {
  return `supportpilot-${category}`;
}

export interface TriageChange {
  /** Priority name that was set (or kept). */
  priority: string;
  /** Priority ID that was set (or kept; used for undo). */
  priorityId: string;
  /** Priority name before apply (null if unknown). */
  previousPriority: string | null;
  /** Priority ID before apply (null if unknown; undo uses ID, not name). */
  previousPriorityId: string | null;
  /** ID of the priority that was suggested (may differ from priorityId when kept). */
  suggestedPriorityId: string | null;
  /** Name of the priority that was suggested (for the panel message). */
  suggestedPriority: string | null;
  label: string;
  labelAdded: boolean;
  /** True when apply kept the current priority because it was already at or above the suggestion. */
  priorityKept: boolean;
  /** Actual state read back from Jira after the write. */
  actualPriority: string | null;
  /**
   * Set by undoTriage when the priority was changed by someone else after triage.
   * Contains the name of the priority that was found (and left unchanged).
   */
  priorityChangedByOther?: string;
}

interface JiraPriority {
  id: string;
  name: string;
}

/**
 * Returns the allowed priorities for the issue, ordered from highest to lowest
 * (Jira returns them in that order from editmeta).
 * READ: uses readAs().
 */
async function fetchAllowedPriorities(issueKey: string): Promise<JiraPriority[]> {
  const requester = await readAs();
  const res = await withTimeout(
    requester.requestJira(route`/rest/api/3/issue/${issueKey}/editmeta`, {
      headers: { Accept: "application/json" },
    }),
    COMMENT_READ_TIMEOUT_MS,
    `Jira took too long to return editmeta for ${issueKey}.`,
  );
  if (!res.ok) return []; // editmeta may not be available; fall back to name-based
  const data = (await res.json()) as {
    fields?: { priority?: { allowedValues?: JiraPriority[] } };
  };
  return data.fields?.priority?.allowedValues ?? [];
}

/**
 * Maps our urgency to the best available Jira priority.
 * Strategy: name-match first (case-insensitive), rank-based fallback.
 * urgent → Critical > Highest > top
 * high   → High > second
 * medium → Medium > middle
 * low    → Low > bottom
 */
function pickPriority(
  urgency: AnalysisResult["urgency"],
  allowed: JiraPriority[],
): JiraPriority | null {
  if (allowed.length === 0) return null;
  const NAME_MAP: Record<AnalysisResult["urgency"], string[]> = {
    urgent: ["critical", "highest"],
    high: ["high"],
    medium: ["medium"],
    low: ["low"],
  };
  const candidates = NAME_MAP[urgency];
  const byName = allowed.find((p) => candidates.includes(p.name.toLowerCase()));
  if (byName) return byName;
  // Rank fallback: urgent → top, high → 25%, medium → 50%, low → bottom.
  const rank = { urgent: 0, high: 0.25, medium: 0.5, low: 1 }[urgency];
  const idx = Math.min(allowed.length - 1, Math.round(rank * (allowed.length - 1)));
  return allowed[idx] ?? null;
}

/**
 * Edits an issue's fields/labels.
 * WRITE: always uses asApp().
 */
async function editIssue(issueKey: string, body: unknown, what: string): Promise<void> {
  const res = await withTimeout(
    writeAs().requestJira(route`/rest/api/3/issue/${issueKey}`, {
      method: "PUT",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
    COMMENT_WRITE_TIMEOUT_MS,
    `Jira took too long to ${what} on ${issueKey}.`,
  );
  if (!res.ok) throw new Error(`Could not ${what} on ${issueKey} (Jira API ${res.status}).`);
}

/** Reads the current priority name and ID from Jira (for read-back after write). READ: uses readAs(). */
async function readPriority(issueKey: string): Promise<{ name: string | null; id: string | null }> {
  try {
    const issue = await withTimeout(
      fetchIssue(issueKey),
      COMMENT_READ_TIMEOUT_MS,
      `Jira took too long to read back ${issueKey}.`,
    );
    const p = issue.fields.priority as { name?: string; id?: string } | null | undefined;
    return { name: p?.name ?? null, id: p?.id ?? null };
  } catch (e) {
    if (e instanceof NeedsAuthenticationError) throw e;
    return { name: null, id: null };
  }
}

/** Sets the priority for `urgency` and adds the category label. Never called automatically. */
export async function applyTriage(
  issueKey: string,
  urgency: AnalysisResult["urgency"],
  category: TriageCategory,
): Promise<TriageChange> {
  const [issue, allowed] = await Promise.all([
    withTimeout(
      fetchIssue(issueKey),
      COMMENT_READ_TIMEOUT_MS,
      `Jira took too long to return ${issueKey}.`,
    ),
    fetchAllowedPriorities(issueKey),
  ]);

  const currentName = issue.fields.priority?.name ?? null;
  const currentId = (issue.fields.priority as { id?: string } | null | undefined)?.id ?? null;
  const label = triageLabel(category);
  const labelAdded = !(issue.fields.labels ?? []).includes(label);

  const suggested = pickPriority(urgency, allowed);

  // Never lower the priority: if the current priority is already higher (lower index), keep it.
  // Equal index (same priority) also counts as "kept" — no write needed for the priority field.
  const currentIdx = allowed.findIndex((p) => p.id === currentId);
  const suggestedIdx = suggested ? allowed.findIndex((p) => p.id === suggested.id) : -1;
  const keepCurrent = currentIdx !== -1 && suggestedIdx !== -1 && currentIdx <= suggestedIdx;

  const target = keepCurrent
    ? { id: currentId!, name: currentName! }
    : (suggested ?? { id: "", name: urgency });

  const updateBody: Record<string, unknown> = {
    update: { labels: [{ add: label }] },
  };
  if (!keepCurrent && target.id) {
    updateBody.fields = { priority: { id: target.id } };
  }
  await editIssue(issueKey, updateBody, "apply the triage");

  const actualPriority = await readPriority(issueKey);

  return {
    priority: target.name,
    priorityId: target.id,
    previousPriority: currentName,
    previousPriorityId: currentId,
    suggestedPriorityId: suggested?.id ?? null,
    suggestedPriority: suggested?.name ?? null,
    label,
    labelAdded,
    priorityKept: keepCurrent,
    actualPriority: actualPriority.name,
  };
}

/** Restores the previous priority by ID and removes the label this app added. WRITE: asApp(). */
export async function undoTriage(issueKey: string, change: TriageChange): Promise<TriageChange> {
  if (!change.label.startsWith("supportpilot-")) throw new Error("Not a SupportPilot label.");

  // Read the current priority before touching anything.
  const current = await readPriority(issueKey);
  const priorityChangedByOther =
    change.priorityId && current.id !== null && current.id !== change.priorityId;

  const updateBody: Record<string, unknown> = {};
  if (priorityChangedByOther) {
    // Someone else changed the priority after triage: leave it alone.
    console.warn(
      `undoTriage: priority on ${issueKey} is now ${current.name} (id ${current.id}), ` +
        `not the one SupportPilot set (id ${change.priorityId}). Priority left as-is.`,
    );
  } else if (change.previousPriorityId) {
    updateBody.fields = { priority: { id: change.previousPriorityId } };
  }
  if (change.labelAdded) {
    updateBody.update = { labels: [{ remove: change.label }] };
  }
  if (Object.keys(updateBody).length > 0) {
    await editIssue(issueKey, updateBody, "undo the triage");
  }
  const after = await readPriority(issueKey);
  return {
    ...change,
    actualPriority: after.name,
    priorityChangedByOther: priorityChangedByOther ? current.name : undefined,
  } as TriageChange & { priorityChangedByOther?: string };
}
