import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseMcpApprovalResponse } from "./mcp-approval-view";
// Registers the handlers; vi.mock calls below are hoisted above this import.
import "./resolver";

type Handler = (req: { payload?: unknown; context: unknown }) => Promise<unknown>;

const mocks = vi.hoisted(() => ({
  handlers: new Map<string, Handler>(),
  readMcpApproval: vi.fn(),
  canApprove: vi.fn(),
}));

vi.mock("@forge/resolver", () => ({
  default: class {
    define(name: string, fn: Handler) {
      mocks.handlers.set(name, fn);
    }
    getDefinitions() {
      return {};
    }
  },
}));

vi.mock("./analysis", () => ({ analyseRequest: vi.fn() }));
vi.mock("./mcp-approval", () => ({
  getMcpApproval: mocks.readMcpApproval,
  decideMcpApproval: vi.fn(),
}));
vi.mock("./jira", () => ({
  applyTriage: vi.fn(),
  hasCommentWithText: vi.fn(),
  postReply: vi.fn(),
  undoTriage: vi.fn(),
  VISIBILITIES: ["internal", "public"],
  TRIAGE_CATEGORIES: [],
  currentUserCanApproveReply: mocks.canApprove,
}));

const context = { accountId: "agent-1", extension: { issue: { key: "IT-16" } } };
const getMcpApproval = () => mocks.handlers.get("getMcpApproval")!({ context });

describe("getMcpApproval resolver", () => {
  beforeEach(() => {
    mocks.readMcpApproval.mockReset();
    mocks.canApprove.mockReset().mockResolvedValue(true);
  });

  it("returns an explicit none status when the request has no MCP approval", async () => {
    mocks.readMcpApproval.mockResolvedValue(null);
    const response = await getMcpApproval();
    expect(response).toEqual({ status: "none" });
    // The panel reads this as "no card", never as a publication in progress.
    expect(parseMcpApprovalResponse(response)).toEqual({ status: "none" });
  });

  it("returns unavailable when the agent cannot review the approval", async () => {
    mocks.readMcpApproval.mockResolvedValue({ id: "a1", status: "pending" });
    mocks.canApprove.mockResolvedValue(false);
    expect(await getMcpApproval()).toEqual({ status: "unavailable" });
  });

  it("returns an approval the panel can parse", async () => {
    const approval = {
      id: "a1",
      issueKey: "IT-16",
      body: "Hi",
      visibility: "internal",
      requestedBy: "agent-2",
      requestedAt: 1,
      expiresAt: 2,
      status: "pending",
    };
    mocks.readMcpApproval.mockResolvedValue(approval);
    expect(parseMcpApprovalResponse(await getMcpApproval())).toEqual(approval);
  });
});
