import { analyseIssue as analyse, postReply } from "./jira";

/** Rovo action "analyse-issue". Forge passes the action inputs as the payload. */
export async function analyseIssue(payload: { issueKey?: string }) {
  const issueKey = payload.issueKey?.trim().toUpperCase();
  if (!issueKey) return { error: "Please give a request key, for example NS-1." };
  try {
    return await analyse(issueKey);
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

/** Rovo action "post-approved-reply". The agent prompt requires explicit user approval first. */
export async function postApprovedReply(payload: { issueKey?: string; body?: string }) {
  const issueKey = payload.issueKey?.trim().toUpperCase();
  if (!issueKey || !payload.body) return { error: "A request key and the approved reply are both required." };
  try {
    await postReply(issueKey, payload.body);
    return { ok: true, message: `The approved reply was posted on ${issueKey}.` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}
