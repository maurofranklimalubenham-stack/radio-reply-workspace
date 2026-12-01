import Resolver from "@forge/resolver";
import api, { route } from "@forge/api";
import { analyse, KB_ARTICLES } from "./ai.js";

const resolver = new Resolver();

// ── helpers ──────────────────────────────────────────────────────────────────

async function fetchIssue(issueKey: string) {
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,comment,reporter,priority`,
  );
  if (!res.ok) throw new Error(`Jira API ${res.status} for ${issueKey}`);
  return res.json() as Promise<{
    fields: {
      summary: string;
      description: { content: { content: { text: string }[] }[] } | null;
      reporter: { displayName: string };
      comment: { comments: { body: { content: { content: { text: string }[] }[] }; author: { displayName: string } }[] };
    };
  }>;
}

function extractText(adf: { content: { content: { text: string }[] }[] } | null): string {
  if (!adf) return "";
  return adf.content
    .flatMap((b) => b.content)
    .map((n) => n.text ?? "")
    .join(" ")
    .trim();
}

// ── resolver functions ────────────────────────────────────────────────────────

/** Called by the issue panel UI to load analysis. */
resolver.define("analyse", async ({ payload }: { payload: { issueKey: string } }) => {
  const issue = await fetchIssue(payload.issueKey);
  const subject = issue.fields.summary;
  const customerComments = issue.fields.comment.comments
    .filter((c) => c.author.displayName === issue.fields.reporter.displayName)
    .map((c) => extractText(c.body))
    .join(" ");
  const description = extractText(issue.fields.description);
  const customerText = `${description} ${customerComments}`.trim();
  const reporterName = issue.fields.reporter.displayName;
  return analyse(subject, customerText, reporterName);
});

/** Called by the issue panel UI when the agent approves and clicks "Send reply". */
resolver.define("postReply", async ({ payload }: { payload: { issueKey: string; body: string } }) => {
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${payload.issueKey}/comment`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        body: {
          type: "doc",
          version: 1,
          content: [{ type: "paragraph", content: [{ type: "text", text: payload.body }] }],
        },
        visibility: null, // public comment
      }),
    },
  );
  if (!res.ok) throw new Error(`Failed to post comment: ${res.status}`);
  return { ok: true };
});

/** Called by the Rovo agent action "analyse-issue". */
resolver.define("analyse-issue", async ({ payload }: { payload: { issueKey: string } }) => {
  const issue = await fetchIssue(payload.issueKey);
  const subject = issue.fields.summary;
  const description = extractText(issue.fields.description);
  const reporterName = issue.fields.reporter.displayName;
  const result = analyse(subject, description, reporterName);
  return {
    ...result,
    knowledgeBase: KB_ARTICLES.map((a) => ({ id: a.id, title: a.title, category: a.category })),
  };
});

/** Called by the Rovo agent action "post-approved-reply". */
resolver.define("post-approved-reply", async ({ payload }: { payload: { issueKey: string; body: string } }) => {
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${payload.issueKey}/comment`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        body: {
          type: "doc",
          version: 1,
          content: [{ type: "paragraph", content: [{ type: "text", text: payload.body }] }],
        },
      }),
    },
  );
  if (!res.ok) throw new Error(`Failed to post comment: ${res.status}`);
  return { ok: true, message: `Reply posted on ${payload.issueKey}.` };
});

export const handler = resolver.getDefinitions();
