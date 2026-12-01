import Resolver from "@forge/resolver";
import { analyseRequest } from "./analysis";
import { postReply } from "./jira";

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
  await postReply(issueKey, body, approver);
  return { ok: true };
});

export const handler = resolver.getDefinitions();
