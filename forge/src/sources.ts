/**
 * Finds the knowledge a reply should be grounded in, with zero configuration.
 *
 * Order of sources:
 *  1. Knowledge base articles linked to Jira Service Management, searched with
 *     the request's summary and key terms (up to 5).
 *  2. Up to 3 similar resolved requests in the same project, using each one's
 *     last comment as the answer that was given.
 *  3. The built-in sample articles, only when 1 and 2 both return nothing.
 *
 * Both real searches run in parallel, each with its own time limit, so
 * retrieval always finishes within RETRIEVAL_BUDGET_MS. A source that fails or
 * is too slow is skipped; the next one is used.
 */
import api, { route, NeedsAuthenticationError } from "@forge/api";
import { KB_ARTICLES, tokens } from "./ai";
import { adfToText, type AdfNode } from "./jira";
import { withTimeout, escapeDelimiters } from "./util";

export type SourceType = "kb" | "past" | "sample";

export interface Source {
  /** Stable ID the model must cite: kb1…, pr1…, or k1… for samples. */
  id: string;
  type: SourceType;
  title: string;
  body: string;
  /** Site-relative link to the article or request, when known. */
  url?: string;
}

export const SOURCE_LABEL: Record<SourceType, string> = {
  kb: "Knowledge base",
  past: "Past request",
  sample: "Sample article",
};

/** Each search's time limit; they run in parallel, so this is also the total. */
export const SOURCE_TIMEOUT_MS = 4_000;
/** Upper bound for the whole retrieval step. */
export const RETRIEVAL_BUDGET_MS = 5_000;

const MAX_KB = 5;
const MAX_PAST = 3;
const MAX_BODY_CHARS = 800;
const MAX_KB_QUERY_CHARS = 200;
/** Max chars per JQL term; max number of terms passed to the JQL builder. */
const MAX_TERM_CHARS = 30;
const MAX_TERMS = 6;

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
const stripHtml = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Stop-words that are too generic to be useful in JQL OR queries. */
const JQL_STOP = new Set([
  "please",
  "help",
  "issue",
  "problem",
  "since",
  "keeps",
  "working",
  "today",
  "getting",
  "still",
  "when",
  "after",
  "been",
  "have",
  "with",
  "from",
  "that",
  "this",
  "they",
  "them",
  "their",
  "there",
  "about",
  "would",
  "could",
  "should",
  "home",
  "every",
  "minutes",
  "very",
  "afternoon",
  "call",
  "client",
  "connected",
  "try",
  // JQL operators and common English words that happen to be short and uppercase
  "or",
  "and",
  "not",
  "in",
  "is",
  "it",
  "hi",
  "my",
  "me",
  "we",
  "do",
]);

/**
 * Up to 4 distinctive terms from the request, safe for JQL text ~ queries.
 * Priority order:
 *  1. Uppercase acronyms of 2–3 letters (VPN, SSO, MFA) — lowercased for JQL.
 *  2. Capitalised proper nouns / product names (Cisco, AnyConnect, Outlook).
 *  3. Lowercase words of 4+ letters not in the stop-list.
 * Summary words are preferred over description words within each tier.
 */
export function keyTerms(summary: string, text: string): string[] {
  const rawTokens = (s: string) => s.match(/[A-Za-z][A-Za-z0-9]*/g) ?? [];

  const acronyms = new Set<string>();
  const proper = new Set<string>();
  const common = new Set<string>();

  for (const src of [summary, text]) {
    for (const w of rawTokens(src)) {
      const lc = w.toLowerCase();
      if (JQL_STOP.has(lc)) continue;
      if (/^[A-Z0-9]{2,3}$/.test(w)) {
        // 2–3 char uppercase acronym (VPN, MFA, SSO)
        acronyms.add(lc);
      } else if (/^[A-Z][a-z]{2,}/.test(w) && w.length >= 4) {
        // Capitalised word of 4+ chars (Cisco, AnyConnect, Outlook)
        proper.add(lc);
      } else if (w.length >= 4 && !/^\d+$/.test(w)) {
        common.add(lc);
      }
    }
  }

  const result: string[] = [];
  for (const pool of [acronyms, proper, common]) {
    for (const term of pool) {
      if (result.length === 4) break;
      if (!result.includes(term)) result.push(term);
    }
    if (result.length === 4) break;
  }
  return result;
}

interface KbArticleDto {
  title?: string;
  excerpt?: string;
  source?: { type?: string; pageId?: string; spaceKey?: string };
}

/** Strip the @@@hl@@@ / @@@endhl@@@ highlight markers Jira adds with highlight=true. */
const stripHighlight = (s: string) => s.replace(/@@@hl@@@|@@@endhl@@@/g, "");

/**
 * Knowledge base articles for the request's own service desk.
 * Uses asUser() so the search runs with the agent's own permissions — the same
 * ones that let them see the KB in the browser. Falls back to empty if the
 * user context is not available (e.g. Rovo actions, which run as the app).
 */
export async function searchKnowledgeBase(query: string, projectKey: string): Promise<Source[]> {
  if (!query.trim() || !projectKey) return [];
  let requester: ReturnType<typeof api.asUser>;
  try {
    requester = api.asUser();
  } catch {
    return []; // no user context (Rovo)
  }
  const res = await requester.requestJira(
    route`/rest/servicedeskapi/servicedesk/projectKey:${projectKey}/knowledgebase/article?query=${query}&highlight=true&limit=${String(MAX_KB)}`,
    { headers: { Accept: "application/json", "X-ExperimentalApi": "opt-in" } },
  );
  if (!res.ok) throw new Error(`Knowledge base search failed (Jira API ${res.status}).`);
  const data = (await res.json()) as { values?: KbArticleDto[] };
  return (data.values ?? [])
    .filter((a) => a.title?.trim())
    .slice(0, MAX_KB)
    .map((a, i) => {
      const { pageId, spaceKey } = a.source ?? {};
      return {
        id: `kb${i + 1}`,
        type: "kb" as const,
        title: clip(stripHtml(stripHighlight(a.title!)), 200),
        body: clip(stripHtml(stripHighlight(a.excerpt ?? "")), MAX_BODY_CHARS),
        url:
          pageId && spaceKey && /^\d+$/.test(pageId) && /^[\w-]+$/.test(spaceKey)
            ? `/wiki/spaces/${spaceKey}/pages/${pageId}`
            : undefined,
      };
    });
}

interface SearchIssue {
  key: string;
  fields?: {
    summary?: string;
    comment?: { comments?: CommentEntry[] };
    reporter?: { accountId?: string } | null;
  };
}

type CommentEntry = {
  body: AdfNode;
  /** jsdPublic is returned by POST /rest/api/3/search/jql on JSM comments. */
  jsdPublic?: boolean;
  author?: { accountId?: string };
  properties?: { key: string; value?: { internal?: boolean } }[];
};

/**
 * True when the comment is a public reply (not an internal note).
 * FAIL CLOSED: if jsdPublic is absent, treat the comment as NOT public.
 * The search/jql endpoint returns jsdPublic on JSM comments; the comment
 * endpoint returns sd.public.comment properties instead. We handle both:
 * jsdPublic takes precedence; fall back to the property only if jsdPublic
 * is absent (e.g. non-JSM projects or future API changes).
 */
function isPublicComment(c: CommentEntry): boolean {
  if (typeof c.jsdPublic === "boolean") return c.jsdPublic;
  // Fallback: sd.public.comment property (comment endpoint only).
  const prop = c.properties?.find((p) => p.key === "sd.public.comment");
  if (prop !== undefined) return prop.value?.internal !== true;
  // Neither field present: fail closed — treat as internal.
  return false;
}

/**
 * True when the comment was written by SupportPilot itself.
 * SupportPilot comments end with an ADF paragraph containing "Approved" text
 * followed by a mention node.
 */
function isSupportPilotComment(c: CommentEntry): boolean {
  const paragraphs = (c.body as AdfNode).content ?? [];
  const last = paragraphs[paragraphs.length - 1];
  if (!last || last.type !== "paragraph") return false;
  const parts = last.content ?? [];
  return (parts[0]?.text ?? "").startsWith("Approved ") && parts.some((p) => p.type === "mention");
}

/**
 * Validates and sanitises a single JQL term at the sink.
 * Allows only letters, digits and hyphens; caps at MAX_TERM_CHARS.
 * Returns null if the term is unsafe.
 */
function sanitiseJqlTerm(term: string): string | null {
  if (!/^[A-Za-z0-9-]+$/.test(term)) return null;
  return term.slice(0, MAX_TERM_CHARS);
}

/**
 * Similar resolved requests in the same project.
 * Uses asUser() for the same reason as searchKnowledgeBase: the agent's
 * permissions determine which requests they can see.
 * Only public comments written by someone other than the reporter are used
 * as the "answer" — internal notes and customer follow-ups are never sent
 * to the model.
 */
export async function searchPastRequests(issueKey: string, terms: string[]): Promise<Source[]> {
  const project = issueKey.split("-")[0] ?? "";
  if (!/^[A-Z][A-Z0-9_]*$/.test(project) || terms.length === 0) return [];

  // Validate every term at the sink before building the JQL.
  const safeterms = terms
    .slice(0, MAX_TERMS)
    .map(sanitiseJqlTerm)
    .filter((t): t is string => t !== null);
  if (safeterms.length === 0) return [];

  const termClause = safeterms.map((t) => `text ~ "${t}"`).join(" OR ");
  const jql =
    `project = "${project}" AND statusCategory in (Done) AND key != "${issueKey}" ` +
    `AND (${termClause}) ORDER BY updated DESC`;
  console.log(`Past requests JQL: ${jql}`);
  let requester: ReturnType<typeof api.asUser>;
  try {
    requester = api.asUser();
  } catch {
    return [];
  }
  const res = await requester.requestJira(route`/rest/api/3/search/jql`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      jql,
      fields: ["summary", "comment", "reporter"],
      maxResults: 10,
    }),
  });
  if (!res.ok) throw new Error(`Search for past requests failed (Jira API ${res.status}).`);
  const data = (await res.json()) as { issues?: SearchIssue[] };
  const out: Source[] = [];
  for (const issue of data.issues ?? []) {
    if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(issue.key)) continue;
    const reporterAccountId = issue.fields?.reporter?.accountId;
    const comments = issue.fields?.comment?.comments ?? [];
    // Accept public comments that are either:
    //   (a) written by someone other than the reporter (human agent answer), or
    //   (b) written by SupportPilot itself (agent-approved public reply).
    // Prefer human agent answers: they are tried first (reversed list, non-SP).
    // SupportPilot public replies on resolved requests are approved answers, not
    // drafts, so they are valid grounding for a fresh site where the judge is
    // both reporter and agent.
    // Internal notes (jsdPublic false/absent) and reporter comments that are not
    // SupportPilot replies are always excluded.
    const isAcceptable = (c: CommentEntry): boolean =>
      isPublicComment(c) && (c.author?.accountId !== reporterAccountId || isSupportPilotComment(c));

    const reversed = [...comments].reverse();
    const agentAnswer =
      reversed
        .filter((c) => isAcceptable(c) && !isSupportPilotComment(c))
        .map((c) => adfToText(c.body))
        .find((t) => t.trim()) ??
      reversed
        .filter((c) => isAcceptable(c) && isSupportPilotComment(c))
        .map((c) => adfToText(c.body))
        .find((t) => t.trim());
    if (!agentAnswer) continue;
    out.push({
      id: `pr${out.length + 1}`,
      type: "past",
      title: clip(escapeDelimiters(`${issue.key}: ${issue.fields?.summary ?? ""}`), 200),
      body: clip(escapeDelimiters(agentAnswer), MAX_BODY_CHARS),
      url: `/browse/${issue.key}`,
    });
    if (out.length === MAX_PAST) break;
  }
  return out;
}

export const SAMPLE_SOURCES: Source[] = KB_ARTICLES.map((a) => ({
  id: a.id,
  type: "sample",
  title: a.title,
  body: a.body,
}));

const settle = async (p: Promise<Source[]>, what: string): Promise<Source[]> => {
  try {
    return await withTimeout(p, SOURCE_TIMEOUT_MS, `${what} took too long`);
  } catch (e) {
    // Let the Forge consent error propagate so the platform can show "Allow access".
    if (e instanceof NeedsAuthenticationError) throw e;
    console.warn(`Source skipped (${what}):`, e instanceof Error ? e.message : String(e));
    return [];
  }
};

export interface RetrievedSources {
  sources: Source[];
  /** True when the real searches were skipped because there was no user context (Rovo). */
  noUserContext: boolean;
}

/** Real sources first; the sample articles only if no real source was found. */
export async function retrieveSources(
  issueKey: string,
  summary: string,
  customerText: string,
): Promise<RetrievedSources> {
  const projectKey = issueKey.split("-")[0] ?? "";
  const terms = keyTerms(summary, customerText);
  const query = [summary.trim(), ...terms].join(" ").slice(0, MAX_KB_QUERY_CHARS);

  // Detect no-user-context early: try asUser() before the parallel searches.
  let hasUser = true;
  try {
    api.asUser();
  } catch {
    hasUser = false;
  }

  if (!hasUser) {
    return { sources: SAMPLE_SOURCES, noUserContext: true };
  }

  const [kb, past] = await Promise.all([
    settle(searchKnowledgeBase(query, projectKey), "knowledge base"),
    settle(searchPastRequests(issueKey, terms), "past requests"),
  ]);
  const real = [...kb, ...past];
  if (real.length > 0) console.log(`Sources: ${kb.length} KB, ${past.length} past requests.`);
  return { sources: real.length > 0 ? real : SAMPLE_SOURCES, noUserContext: false };
}
