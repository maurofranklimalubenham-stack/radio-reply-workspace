import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseMcpApprovalResponse } from "./mcp-approval-view";
// Registers the handlers; vi.mock calls below are hoisted above this import.
import "./resolver";

type Handler = (req: { payload?: unknown; context: unknown }) => Promise<unknown>;

const mocks = vi.hoisted(() => ({
  handlers: new Map<string, Handler>(),
  readMcpApproval: vi.fn(),
  canApprove: vi.fn(),
  postReply: vi.fn(),
  hasCommentWithText: vi.fn(),
  applyTriage: vi.fn(),
  undoTriage: vi.fn(),
  analyseRequest: vi.fn(),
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

vi.mock("./analysis", () => ({ analyseRequest: mocks.analyseRequest }));
vi.mock("./mcp-approval", () => ({
  getMcpApproval: mocks.readMcpApproval,
  decideMcpApproval: vi.fn(),
}));
vi.mock("./jira", () => ({
  applyTriage: mocks.applyTriage,
  hasCommentWithText: mocks.hasCommentWithText,
  postReply: mocks.postReply,
  undoTriage: mocks.undoTriage,
  VISIBILITIES: ["internal", "public"],
  TRIAGE_CATEGORIES: ["network"],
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

describe("write resolvers require a JSM agent", () => {
  const call = (name: string, payload: unknown, ctx: unknown = context) =>
    mocks.handlers.get(name)!({ payload, context: ctx });
  const writes = () => [mocks.postReply, mocks.applyTriage, mocks.undoTriage];

  beforeEach(() => {
    mocks.canApprove.mockReset().mockResolvedValue(true);
    mocks.hasCommentWithText.mockReset().mockResolvedValue(false);
    for (const w of writes()) w.mockReset().mockResolvedValue({});
  });

  it("posts a reply for an agent", async () => {
    await expect(call("postReply", { body: "Hi", visibility: "public" })).resolves.toMatchObject({
      ok: true,
    });
    expect(mocks.postReply).toHaveBeenCalledTimes(1);
    expect(mocks.canApprove).toHaveBeenCalledWith("IT-16");
  });

  it.each([
    ["postReply", { body: "Hi", visibility: "public" }],
    ["applyTriage", { urgency: "high", category: "network" }],
    ["undoTriage", { previousPriorityId: "3", addedLabel: "supportpilot-network" }],
  ])("%s refuses a user who is not an agent and writes nothing", async (name, payload) => {
    mocks.canApprove.mockResolvedValue(false);
    await expect(call(name, payload)).rejects.toThrow(/Only a Jira Service Management agent/);
    for (const w of writes()) expect(w).not.toHaveBeenCalled();
    expect(mocks.hasCommentWithText).not.toHaveBeenCalled();
  });

  it("refuses when Jira gives no user, without asking for permissions", async () => {
    const anonymous = { extension: { issue: { key: "IT-16" } } };
    await expect(
      call("postReply", { body: "Hi", visibility: "internal" }, anonymous),
    ).rejects.toThrow(/could not identify the current user/);
    expect(mocks.canApprove).not.toHaveBeenCalled();
    expect(mocks.postReply).not.toHaveBeenCalled();
  });

  it("does not post when the permission check itself fails", async () => {
    mocks.canApprove.mockRejectedValue(
      new Error("Could not verify Jira agent permissions (API 500)."),
    );
    await expect(call("postReply", { body: "Hi", visibility: "public" })).rejects.toThrow(
      /API 500/,
    );
    expect(mocks.postReply).not.toHaveBeenCalled();
  });
});

describe("analyse resolver decides agent access first", () => {
  const analyse = (ctx: unknown = context) => mocks.handlers.get("analyse")!({ context: ctx });

  beforeEach(() => {
    mocks.canApprove.mockReset().mockResolvedValue(true);
    mocks.analyseRequest.mockReset().mockResolvedValue({ issueKey: "IT-16", draft: "Hi" });
  });

  it("analyses the request for an agent", async () => {
    expect(await analyse()).toEqual({ issueKey: "IT-16", draft: "Hi" });
    expect(mocks.canApprove).toHaveBeenCalledWith("IT-16");
    expect(mocks.analyseRequest).toHaveBeenCalledWith("IT-16");
  });

  it("returns no-agent and never analyses for a user who is not an agent", async () => {
    mocks.canApprove.mockResolvedValue(false);
    expect(await analyse()).toEqual({ access: "no-agent", issueKey: "IT-16" });
    expect(mocks.analyseRequest).not.toHaveBeenCalled();
  });

  it("fails closed when the permission check fails", async () => {
    mocks.canApprove.mockRejectedValue(
      new Error("Could not verify Jira agent permissions (API 500)."),
    );
    await expect(analyse()).rejects.toThrow(/API 500/);
    expect(mocks.analyseRequest).not.toHaveBeenCalled();
  });

  it("refuses when Jira gives no user, without analysing", async () => {
    await expect(analyse({ extension: { issue: { key: "IT-16" } } })).rejects.toThrow(
      /could not identify the current user/,
    );
    expect(mocks.canApprove).not.toHaveBeenCalled();
    expect(mocks.analyseRequest).not.toHaveBeenCalled();
  });
});
