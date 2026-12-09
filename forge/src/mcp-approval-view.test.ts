import { describe, expect, it } from "vitest";
import { parseMcpApprovalResponse } from "./mcp-approval-view";

describe("MCP approval response", () => {
  it("recognizes the explicit no-approval and unavailable states", () => {
    expect(parseMcpApprovalResponse({ status: "none" })).toEqual({ status: "none" });
    expect(parseMcpApprovalResponse({ status: "unavailable" })).toEqual({
      status: "unavailable",
    });
  });

  it.each([null, undefined, {}, { ok: true }, { status: "processing" }, { status: "publishing" }])(
    "reports an invalid response instead of claiming publication is in progress (%j)",
    (value) => {
      expect(() => parseMcpApprovalResponse(value)).toThrow("could not be read");
    },
  );

  it.each(["pending", "publishing", "uncertain", "published"])(
    "preserves a valid %s approval",
    (status) => {
      const approval = {
        id: "a1",
        issueKey: "IT-21",
        body: "Hi",
        visibility: "public",
        requestedBy: "agent",
        requestedAt: 1,
        expiresAt: 2,
        status,
      };
      expect(parseMcpApprovalResponse(approval)).toEqual(approval);
    },
  );
});
