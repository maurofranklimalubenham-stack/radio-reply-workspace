import { randomUUID } from "node:crypto";
import { kvs } from "@forge/kvs";
import { ISSUE_KEY_PATTERN } from "./confirm";
import { MAX_REPLY_CHARS, VISIBILITIES, type Visibility } from "./jira";

export const MCP_APPROVAL_TTL_MS = 15 * 60 * 1000;

export interface PendingMcpReply {
  id: string;
  issueKey: string;
  body: string;
  visibility: Visibility;
  requestedBy: string;
  requestedAt: number;
  expiresAt: number;
}

export interface McpDecision {
  decision: "approved" | "rejected";
  accountId: string;
  decidedAt: number;
}

export interface McpPublicationResult {
  outcome: "posted" | "already_exists";
  completedAt: number;
}

export type McpApprovalStatus =
  "pending" | "approved" | "rejected" | "publishing" | "published" | "uncertain" | "expired";

export interface McpApprovalView extends PendingMcpReply {
  status: McpApprovalStatus;
  decidedBy?: string;
}

const activeKey = (issueKey: string) => "mcp:active:" + issueKey;
const requestKey = (id: string) => "mcp:request:" + id;
const decisionKey = (id: string) => "mcp:decision:" + id;
const publishingKey = (id: string) => "mcp:publishing:" + id;
const resultKey = (id: string) => "mcp:result:" + id;
const ttl = { value: 15, unit: "MINUTES" as const };
const APPROVAL_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const validateApprovalId = (id: string) => {
  if (!APPROVAL_ID_PATTERN.test(id)) throw new Error("The approval ID is invalid.");
};

const normaliseIssueKey = (value: string) => {
  const key = value.trim().toUpperCase();
  if (!ISSUE_KEY_PATTERN.test(key))
    throw new Error("Use a valid Jira request key, for example IT-17.");
  return key;
};

const asPending = async (id: string) =>
  (await kvs.get(requestKey(id))) as PendingMcpReply | undefined;

const setOnce = async (key: string, value: unknown, recordTtl = ttl): Promise<boolean> => {
  try {
    await kvs.set(key, value, { keyPolicy: "FAIL_IF_EXISTS", ttl: recordTtl });
    return true;
  } catch (error) {
    if ((await kvs.get(key)) !== undefined) return false;
    throw error;
  }
};

const decisionFor = async (id: string) =>
  (await kvs.get(decisionKey(id))) as McpDecision | undefined;

const resultFor = async (id: string) =>
  (await kvs.get(resultKey(id))) as McpPublicationResult | undefined;

export async function getMcpApproval(issueKeyInput: string): Promise<McpApprovalView | null> {
  const issueKey = normaliseIssueKey(issueKeyInput);
  const id = (await kvs.get(activeKey(issueKey))) as string | undefined;
  if (!id) return null;
  const pending = await asPending(id);
  if (!pending) return null;

  const decision = await decisionFor(id);
  const result = await resultFor(id);
  const claimed = (await kvs.get(publishingKey(id))) !== undefined;
  let status: McpApprovalStatus = "pending";
  if (Date.now() >= pending.expiresAt) status = "expired";
  else if (decision?.decision === "rejected") status = "rejected";
  else if (result?.outcome === "posted") status = "published";
  else if (result?.outcome === "already_exists") status = "published";
  else if (claimed) status = decision?.decision === "approved" ? "uncertain" : "publishing";
  else if (decision?.decision === "approved") status = "approved";

  return { ...pending, status, ...(decision ? { decidedBy: decision.accountId } : {}) };
}

export async function createMcpApproval(input: {
  issueKey: string;
  body: string;
  visibility: string;
  requestedBy: string;
}): Promise<PendingMcpReply> {
  const issueKey = normaliseIssueKey(input.issueKey);
  const body = input.body.trim();
  if (!body) throw new Error("The proposed reply is empty.");
  if (body.length > MAX_REPLY_CHARS) {
    throw new Error("The proposed reply exceeds Jira's comment length limit.");
  }
  if (!VISIBILITIES.includes(input.visibility as Visibility)) {
    throw new Error("Visibility must be internal or public.");
  }
  if (!input.requestedBy)
    throw new Error("The Atlassian user could not be identified. Nothing was saved.");

  const lock = "mcp:creating:" + issueKey;
  if (!(await setOnce(lock, { at: Date.now() }, { value: 1, unit: "MINUTES" }))) {
    throw new Error(
      "Another reply approval is being created for this Jira request. Refresh the issue panel shortly.",
    );
  }

  try {
    const active = await kvs.get(activeKey(issueKey));
    if (typeof active === "string") {
      const current = await asPending(active);
      if (current && Date.now() < current.expiresAt) {
        const view = await getMcpApproval(issueKey);
        if (
          view &&
          view.status !== "rejected" &&
          view.status !== "expired" &&
          view.status !== "published"
        ) {
          throw new Error(
            "There is already an active SupportPilot approval for this request. Review it in the Jira panel first.",
          );
        }
      }
      await kvs.delete(activeKey(issueKey));
    }

    const now = Date.now();
    const pending: PendingMcpReply = {
      id: randomUUID(),
      issueKey,
      body,
      visibility: input.visibility as Visibility,
      requestedBy: input.requestedBy,
      requestedAt: now,
      expiresAt: now + MCP_APPROVAL_TTL_MS,
    };

    await kvs.set(requestKey(pending.id), pending, { keyPolicy: "FAIL_IF_EXISTS", ttl });
    if (!(await setOnce(activeKey(issueKey), pending.id))) {
      await kvs.delete(requestKey(pending.id));
      throw new Error(
        "Another reply approval was just requested for this Jira request. Refresh the issue panel.",
      );
    }
    return pending;
  } finally {
    try {
      await kvs.delete(lock);
    } catch {
      // The short lock TTL releases a stuck lock even if cleanup fails.
    }
  }
}

export async function decideMcpApproval(input: {
  issueKey: string;
  approvalId: string;
  accountId: string;
  decision: "approved" | "rejected";
}): Promise<McpDecision> {
  const issueKey = normaliseIssueKey(input.issueKey);
  validateApprovalId(input.approvalId);
  const pending = await asPending(input.approvalId);
  if (!pending || pending.issueKey !== issueKey)
    throw new Error("This approval does not belong to the open request.");
  if (Date.now() >= pending.expiresAt)
    throw new Error("This approval has expired. Request a new one from the MCP client.");
  if (!input.accountId)
    throw new Error("The Jira user could not be identified. Nothing was approved.");
  if ((await kvs.get(activeKey(issueKey))) !== pending.id)
    throw new Error("This approval is no longer active.");

  const decision: McpDecision = {
    decision: input.decision,
    accountId: input.accountId,
    decidedAt: Date.now(),
  };
  if (!(await setOnce(decisionKey(pending.id), decision))) {
    throw new Error("This approval has already been approved or rejected.");
  }
  return decision;
}

export async function claimMcpPublication(approvalId: string, accountId: string) {
  validateApprovalId(approvalId);
  const pending = await asPending(approvalId);
  if (!pending) throw new Error("Approval not found or expired. No reply was posted.");
  if (Date.now() >= pending.expiresAt)
    throw new Error("This approval has expired. No reply was posted.");
  if ((await kvs.get(activeKey(pending.issueKey))) !== pending.id) {
    throw new Error("This approval is no longer active. No reply was posted.");
  }
  const decision = await decisionFor(approvalId);
  if (decision?.decision !== "approved")
    throw new Error(
      "A Jira agent must approve this exact reply in the issue panel first. Nothing was posted.",
    );
  if (decision.accountId !== accountId)
    throw new Error(
      "Only the Jira agent who approved this reply can publish it. Nothing was posted.",
    );
  const result = await resultFor(approvalId);
  if (result) return { status: "completed" as const, pending, result };

  const claimed = await setOnce(publishingKey(approvalId), {
    accountId,
    claimedAt: Date.now(),
  });
  if (!claimed) {
    const completed = await resultFor(approvalId);
    if (completed) return { status: "completed" as const, pending, result: completed };
    return { status: "uncertain" as const, pending };
  }
  return { status: "claimed" as const, pending };
}

export async function completeMcpPublication(
  approvalId: string,
  outcome: McpPublicationResult["outcome"],
) {
  await kvs.set(resultKey(approvalId), { outcome, completedAt: Date.now() }, { ttl });
}

export async function releaseMcpPublicationClaim(approvalId: string) {
  await kvs.delete(publishingKey(approvalId));
}
