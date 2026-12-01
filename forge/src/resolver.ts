import Resolver from "@forge/resolver";
import { analyseIssue, postReply } from "./jira";

const resolver = new Resolver();

/** Issue panel: analyse the request the panel is shown on. */
resolver.define("analyse", async ({ context }) => {
  const issueKey = (context.extension as { issue?: { key?: string } }).issue?.key;
  if (!issueKey) throw new Error("No request in context.");
  return analyseIssue(issueKey);
});

/** Issue panel: post the reply after the agent clicked "Approve and post". */
resolver.define("postReply", async ({ payload, context }) => {
  const issueKey = (context.extension as { issue?: { key?: string } }).issue?.key;
  const { body } = payload as { body: string };
  if (!issueKey) throw new Error("No request in context.");
  await postReply(issueKey, body);
  return { ok: true };
});

export const handler = resolver.getDefinitions();
