import Resolver from "@forge/resolver";
import { analyseRequest } from "./analysis";
import { hasCommentWithText, postReply } from "./jira";

const resolver = new Resolver();

resolver.define("analyse", async ({ context }) => {
  const issueKey = (context.extension as { issue?: { key?: string } }).issue?.key;
  if (!issueKey) throw new Error("No request in context.");
  return analyseRequest(issueKey);
});

resolver.define("postReply", async ({ payload, context }) => {
  const issueKey = (context.extension as { issue?: { key?: string } }).issue?.key;
  const { body } = payload as { body: string };
  if (!issueKey) throw new Error("No request in context.");
  // The agent who clicked "Approve and post reply" — recorded on the comment.
  const approver = (context as { accountId?: string }).accountId;
  // Makes "Try again" safe after a timeout: if Jira did save the earlier
  // attempt, don't post the same reply a second time.
  if (body?.trim() && (await hasCommentWithText(issueKey, body))) {
    return { ok: true, alreadyPosted: true };
  }
  await postReply(issueKey, body, approver);
  return { ok: true, alreadyPosted: false };
});

export const handler = resolver.getDefinitions();
