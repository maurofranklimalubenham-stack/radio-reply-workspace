# ADR-005: Four-step MCP approval with panel gate

**Status:** Accepted  
**Date:** 2026-12-04 (commit `5304d40` — "feat: add approval-gated Rovo MCP tools")  
**Evidence:** `forge/src/mcp-approval.ts`, `forge/src/actions.ts`, `forge/manifest.yml`

---

## Context

MCP tools allow external AI clients to interact with SupportPilot. An external client could propose a reply and publish it without any human review if there were no gate.

## Problem

How do we allow MCP clients to propose replies while ensuring a JSM agent reviews and approves the exact text before it is posted?

## Options considered

1. **Direct MCP posting** — MCP client posts immediately; no panel review
2. **Two-step like Rovo** — HMAC token; agent approves in Rovo chat
3. **Four-step with panel gate** — MCP proposes; JSM agent approves in the Jira panel; MCP publishes

## Decision

Four-step flow with a mandatory panel gate:

1. MCP client calls `request-reply-approval` — stores proposed reply in KVS, returns `approvalId`
2. JSM agent opens the Jira panel, sees the exact text and audience, approves or rejects
3. MCP client calls `publish-approved-reply(approvalId)` — verifies same user, re-checks permissions, posts

The panel gate is enforced in code: `publish-approved-reply` checks that `decideMcpApproval` was called with `"approved"` by the same Atlassian account that is calling `publish-approved-reply`.

## Consequences

**Positive:**
- The JSM agent sees the exact text in the Jira panel before it is posted
- The MCP client cannot change the text after the agent approves it
- Only the approving agent can publish — another user cannot hijack the approval
- Agent permissions are re-checked at publish time
- Atomic KVS claim prevents concurrent duplicate posts

**Negative:**
- Four steps is more complex than two
- The 15-minute approval window may be too short for some workflows
- Only one active approval per issue at a time
- End-to-end operation NOT VERIFIED (BLOCKED — no MCP client connected)

## Notes

The Rovo two-step (ADR-004) and MCP four-step are separate flows. The Rovo flow uses an HMAC token; the MCP flow uses KVS state. They share the same `postReply()` function for the actual Jira write.
