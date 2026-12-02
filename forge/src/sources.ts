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
import api, { route } from "@forge/api";
import { KB_ARTICLES, tokens } from "./ai";
import { adfToText, type AdfNode } from "./jira";
import { withTimeout } from "./util";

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

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
const stripHtml = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Stop-words that are too generic to be useful in JQL OR queries. */
const JQL_STOP = new Set([
  "please", "help", "issue", "problem", "since", "keeps", "working", "today",
  "getting", "still", "when", "after", "been", "have", "with", "from", "that",
  "this", "they", "them", "their", "there", "about", "would", "could", "should",
]);

/** Up to 4 distinctive words from the request, letters only (safe in JQL). */
export function keyTerms(summary: string, text: string): string[] {
  const seen = new Set<string>();
  for (const w of [...tokens(summary), ...tokens(text)]) {
    if (w.length >= 4 && !/^\d+$/.test(w) && !JQL_STOP.has(w)) seen.add(w);
    if (seen.size === 4) break;
  }
  return [...seen];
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
export async function searchKnowledgeBase(
  query: string,
  projectKey: string,
): Promise<Source[]> {
  if (!query.trim() || !projectKey) return [];
  let requester: typeof api.asApp;
  try {
    requester = api.asUser;
  } catch {
    return []; // no user context (Rovo)
  }
  const res = await requester()
    .requestJira(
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
  fields?: { summary?: string; comment?: { comments?: { body: AdfNode }[] } };
}

/**
 * Similar resolved requests in the same project.
 * Uses asUser() for the same reason as searchKnowledgeBase: the agent's
 * permissions determine which requests they can see.
 */
export async function searchPastRequests(issueKey: string, terms: string[]): Promise<Source[]> {
  const project = issueKey.split("-")[0] ?? "";
  if (!/^[A-Z][A-Z0-9_]*$/.test(project) || terms.length === 0) return [];
  const termClause = terms.map((t) => `text ~ "${t}"`).join(" OR ");
  const jql =
    `project = "${project}" AND statusCategory = Done AND key != "${issueKey}" ` +
    `AND (${termClause}) ORDER BY updated DESC`;
  let requester: typeof api.asApp;
  try {
    requester = api.asUser;
  } catch {
    return [];
  }
  const res = await requester().requestJira(route`/rest/api/3/search/jql`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ jql, fields: ["summary", "comment"], maxResults: 10 }),
  });
  if (!res.ok) throw new Error(`Search for past requests failed (Jira API ${res.status}).`);
  const data = (await res.json()) as { issues?: SearchIssue[] };
  const out: Source[] = [];
  for (const issue of data.issues ?? []) {
    const comments = issue.fields?.comment?.comments ?? [];
    const answer = [...comments]
      .reverse()
      .map((c) => adfToText(c.body))
      .find((t) => t.trim());
    if (!answer || !/^[A-Z][A-Z0-9_]*-\d+$/.test(issue.key)) continue;
    out.push({
      id: `pr${out.length + 1}`,
      type: "past",
      title: clip(`${issue.key}: ${issue.fields?.summary ?? ""}`, 200),
      body: clip(answer, MAX_BODY_CHARS),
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
    console.warn(`Source skipped (${what}):`, e instanceof Error ? e.message : String(e));
    return [];
  }
};

/** Real sources first; the sample articles only if no real source was found. */
export async function retrieveSources(
  issueKey: string,
  summary: string,
  customerText: string,
): Promise<Source[]> {
  const projectKey = issueKey.split("-")[0] ?? "";
  const terms = keyTerms(summary, customerText);
  const query = [summary.trim(), ...terms].join(" ").slice(0, 200);
  const [kb, past] = await Promise.all([
    settle(searchKnowledgeBase(query, projectKey), "knowledge base"),
    settle(searchPastRequests(issueKey, terms), "past requests"),
  ]);
  const real = [...kb, ...past];
  if (real.length > 0) console.log(`Sources: ${kb.length} KB, ${past.length} past requests.`);
  return real.length > 0 ? real : SAMPLE_SOURCES;
}
