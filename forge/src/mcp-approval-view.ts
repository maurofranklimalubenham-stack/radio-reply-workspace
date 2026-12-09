import type { McpApprovalStatus, McpApprovalView } from "./mcp-approval";

export type McpApprovalResponse = McpApprovalView | { status: "unavailable" } | { status: "none" };

const statuses: readonly string[] = [
  "pending",
  "approved",
  "rejected",
  "publishing",
  "published",
  "uncertain",
  "expired",
];

function isApprovalStatus(value: unknown): value is McpApprovalStatus {
  return typeof value === "string" && statuses.includes(value);
}

export function parseMcpApprovalResponse(value: unknown): McpApprovalResponse {
  if (typeof value !== "object" || value === null || !("status" in value)) {
    throw new Error("The MCP approval status could not be read. Refresh the approval status.");
  }
  if (value.status === "none" || value.status === "unavailable") {
    return { status: value.status };
  }
  if (
    !isApprovalStatus(value.status) ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !value.id ||
    !("issueKey" in value) ||
    typeof value.issueKey !== "string" ||
    !("body" in value) ||
    typeof value.body !== "string" ||
    !("visibility" in value) ||
    (value.visibility !== "internal" && value.visibility !== "public") ||
    !("requestedBy" in value) ||
    typeof value.requestedBy !== "string" ||
    !("requestedAt" in value) ||
    typeof value.requestedAt !== "number" ||
    !("expiresAt" in value) ||
    typeof value.expiresAt !== "number" ||
    ("decidedBy" in value && typeof value.decidedBy !== "string")
  ) {
    throw new Error("The MCP approval status could not be read. Refresh the approval status.");
  }
  return {
    status: value.status,
    id: value.id,
    issueKey: value.issueKey,
    body: value.body,
    visibility: value.visibility,
    requestedBy: value.requestedBy,
    requestedAt: value.requestedAt,
    expiresAt: value.expiresAt,
    ...("decidedBy" in value && typeof value.decidedBy === "string"
      ? { decidedBy: value.decidedBy }
      : {}),
  };
}
