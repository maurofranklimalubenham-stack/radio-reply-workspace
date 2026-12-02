import Resolver from "@forge/resolver";
import { analyseRequest } from "./analysis";
import {
  applyTriage,
  hasCommentWithText,
  postReply,
  undoTriage,
  VISIBILITIES,
  TRIAGE_CATEGORIES,
  type TriageChange,
  type TriageCategory,
  type Visibility,
} from "./jira";
import type { AnalysisResult } from "./ai";

const resolver = new Resolver();

const issueKeyOf = (context: unknown) => {
  const key = (context as { extension?: { issue?: { key?: string } } }).extension?.issue?.key;
  if (!key) throw new Error("No request in context.");
  return key;
};

resolver.define("analyse", async ({ context }) => analyseRequest(issueKeyOf(context)));

resolver.define("postReply", async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const { body, visibility = "internal" } = payload as { body: string; visibility?: string };
  if (!VISIBILITIES.includes(visibility as Visibility)) throw new Error("Unknown visibility.");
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
  const safeCategory = (CATEGORIES.has(category as TriageCategory) ? category : "other") as TriageCategory;
  return applyTriage(
    issueKeyOf(context),
    urgency as AnalysisResult["urgency"],
    safeCategory,
  );
});

resolver.define("undoTriage", async ({ payload, context }) => {
  const change = await undoTriage(issueKeyOf(context), payload as TriageChange);
  return { ok: true, change };
});

export const handler = resolver.getDefinitions();
