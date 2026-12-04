import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, unknown>();
const mocks = vi.hoisted(() => ({ set: vi.fn(), get: vi.fn(), delete: vi.fn() }));

vi.mock("@forge/kvs", () => ({
  kvs: {
    set: (...args: Parameters<typeof mocks.set>) => mocks.set(...args),
    get: (...args: Parameters<typeof mocks.get>) => mocks.get(...args),
    delete: (...args: Parameters<typeof mocks.delete>) => mocks.delete(...args),
  },
}));
vi.mock("@forge/api", () => ({
  default: {
    asApp: () => ({ requestJira: vi.fn() }),
    asUser: () => ({ requestJira: vi.fn() }),
  },
  route: (strings: TemplateStringsArray, ...values: unknown[]) =>
    String.raw({ raw: strings }, ...values),
  NeedsAuthenticationError: class NeedsAuthenticationError extends Error {},
}));

import {
  claimMcpPublication,
  createMcpApproval,
  decideMcpApproval,
  getMcpApproval,
  MCP_APPROVAL_TTL_MS,
} from "./mcp-approval";

beforeEach(() => {
  store.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-04T12:00:00Z"));
  mocks.set.mockReset();
  mocks.get.mockReset();
  mocks.delete.mockReset();
  mocks.set.mockImplementation(
    async (key: string, value: unknown, options?: { keyPolicy?: string }) => {
      await Promise.resolve();
      if (options?.keyPolicy === "FAIL_IF_EXISTS" && store.has(key))
        throw new Error("Key already exists");
      store.set(key, value);
    },
  );
  mocks.get.mockImplementation(async (key: string) => store.get(key));
  mocks.delete.mockImplementation(async (key: string) => {
    store.delete(key);
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("MCP human approval state", () => {
  const request = () =>
    createMcpApproval({
      issueKey: "it-17",
      body: "I reviewed the connection issue and will follow up.",
      visibility: "internal",
      requestedBy: "agent-1",
    });

  it("keeps a new reply pending and returns it only on the matching Jira issue", async () => {
    const pending = await request();
    expect(await getMcpApproval("IT-17")).toMatchObject({
      id: pending.id,
      status: "pending",
      body: pending.body,
      visibility: "internal",
    });
    expect(await getMcpApproval("IT-18")).toBeNull();
  });

  it("rejects a decision for a different request and prevents approval after rejection", async () => {
    const pending = await request();
    await expect(
      decideMcpApproval({
        issueKey: "IT-18",
        approvalId: pending.id,
        accountId: "agent-1",
        decision: "approved",
      }),
    ).rejects.toThrow("does not belong");
    await decideMcpApproval({
      issueKey: "IT-17",
      approvalId: pending.id,
      accountId: "agent-1",
      decision: "rejected",
    });
    expect(await getMcpApproval("IT-17")).toMatchObject({ status: "rejected" });
    await expect(claimMcpPublication(pending.id, "agent-1")).rejects.toThrow("must approve");
  });

  it("allows publication only for the exact Jira agent who approved", async () => {
    const pending = await request();
    await decideMcpApproval({
      issueKey: "IT-17",
      approvalId: pending.id,
      accountId: "agent-1",
      decision: "approved",
    });
    await expect(claimMcpPublication(pending.id, "agent-2")).rejects.toThrow("Only the Jira agent");
    expect(await claimMcpPublication(pending.id, "agent-1")).toMatchObject({ status: "claimed" });
  });

  it("uses an atomic one-time claim when two publish calls race", async () => {
    const pending = await request();
    await decideMcpApproval({
      issueKey: "IT-17",
      approvalId: pending.id,
      accountId: "agent-1",
      decision: "approved",
    });
    const outcomes = await Promise.all([
      claimMcpPublication(pending.id, "agent-1"),
      claimMcpPublication(pending.id, "agent-1"),
    ]);
    expect(outcomes.map((outcome) => outcome.status).sort()).toEqual(["claimed", "uncertain"]);
  });

  it("serializes simultaneous approval requests for the same issue", async () => {
    const outcomes = await Promise.allSettled([request(), request()]);
    const created = outcomes.filter((outcome) => outcome.status === "fulfilled");
    const rejected = outcomes.filter((outcome) => outcome.status === "rejected");
    expect(created).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    const pending = created[0];
    if (pending?.status !== "fulfilled") throw new Error("Expected one active approval.");
    expect(await getMcpApproval("IT-17")).toMatchObject({
      id: pending.value.id,
      status: "pending",
    });
  });

  it("expires approvals and blocks replay or a second active request", async () => {
    const pending = await request();
    await expect(request()).rejects.toThrow("already an active");
    vi.setSystemTime(new Date(Date.now() + MCP_APPROVAL_TTL_MS));
    await expect(claimMcpPublication(pending.id, "agent-1")).rejects.toThrow("expired");
    const replacement = await request();
    expect(replacement.id).not.toBe(pending.id);
  });
});
