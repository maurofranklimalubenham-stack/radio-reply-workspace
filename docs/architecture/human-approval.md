# SupportPilot AI — Human Approval

**Status:** Current (INSPECTED)  
**Last updated:** 2026-12-11  
**Evidence:** `forge/src/resolver.ts`, `forge/src/actions.ts`, `forge/src/mcp-approval.ts`, `forge/src/confirm.ts`

---

## Principle

Nothing is posted to Jira without an explicit human action. This is enforced in code, not just by convention. The three posting paths (panel, Rovo, MCP) each have distinct approval mechanisms, but all share the same guarantee: no automated posting.

---

## Who can approve

An approver must be:
1. A Jira Service Management agent in the service space (`SERVICEDESK_AGENT` permission)
2. Able to add comments to the specific request (`ADD_COMMENTS` permission)

This is checked by `currentUserCanApproveReply()` in `jira.ts`, which calls:
```
GET /rest/api/3/mypermissions?issueKey={key}&permissions=SERVICEDESK_AGENT,ADD_COMMENTS
```

This check uses `asUser()` and never falls back to `asApp()`. A user who can open the panel but is not a JSM agent sees an explanation message and cannot post or apply triage.

---

## Approval paths

### Path 1: Issue panel

```
Agent opens panel → Analysis shown → Agent edits draft → Agent clicks button
                                                              ↓
                                              "Approve and reply to customer"
                                              "Post as internal note"
```

The panel calls `resolver.postReply()` which:
1. Checks agent permission (`requireAgent()`)
2. Checks for duplicate (same text + visibility already on request)
3. Posts via `postReply()` in `jira.ts` using `asApp()`

**Approval record:** The comment ends with `Approved by [~accountid:{agentId}]`, rendered by Jira as the agent's current display name.

### Path 2: Rovo Agent (two-step)

```
Step 1: Agent calls post-approved-reply (no token)
        → Returns exact text + confirmation token
        → Nothing posted

Step 2: Agent approves the shown text
        → Calls post-approved-reply again with same text + token
        → Token verified (HMAC, expiry, user binding)
        → Agent permission checked
        → Posted
```

**Approval record:** Comment ends with `Approved in Rovo by [~accountid:{agentId}]`.

### Path 3: MCP (four-step)

```
Step 1: MCP client calls request-reply-approval
        → Stores proposed reply in KVS
        → Returns approvalId
        → Nothing posted

Step 2: JSM agent opens panel
        → Sees MCP approval card with exact text and audience
        → Clicks "Approve exact text" or "Reject"
        → Decision stored in KVS

Step 3: MCP client calls publish-approved-reply(approvalId)
        → Verifies same user approved
        → Re-checks agent permission
        → Posts
```

**Approval record:** Comment ends with `Approved through SupportPilot MCP by [~accountid:{agentId}]`.

---

## Approval states (MCP path)

```mermaid
stateDiagram-v2
    [*] --> pending: MCP client requests approval
    pending --> approved: Agent approves in panel
    pending --> rejected: Agent rejects in panel
    pending --> expired: 15 min elapsed
    approved --> publishing: MCP client claims publication
    publishing --> published: Jira confirms post
    publishing --> uncertain: Jira timeout/5xx
    rejected --> [*]: Cannot publish
    expired --> [*]: Cannot publish
    published --> [*]: Cannot publish again
```

---

## Duplicate protection

All three paths check for an existing identical comment before posting:

```typescript
if (await hasCommentWithText(issueKey, body, visibility)) {
  return { ok: true, alreadyPosted: true };
}
```

`hasCommentWithText()` reads the last 100 comments via the JSM request-comment endpoint and compares text (whitespace-normalised, ignoring the approval line) and visibility (`public` field).

Additionally, the Rovo and MCP paths use atomic KVS claims (`FAIL_IF_EXISTS`) to prevent concurrent duplicate posts.

---

## Expiry and cancellation

| Path | Expiry | Cancellation |
|---|---|---|
| Panel | No expiry — agent can take as long as needed | Agent closes panel or navigates away |
| Rovo token | 15 minutes from step 1 | Token expires; agent must restart from step 1 |
| MCP approval | 15 minutes from `request-reply-approval` | Agent rejects in panel; or approval expires |

---

## Triage approval

Apply triage (priority + label) also requires agent permission. The `applyTriage` resolver function calls `requireAgent()` before writing. Undo also requires agent permission.

The Undo button is disabled while a triage write is in flight (panel state machine) to prevent double-apply races.

---

## What is NOT automated

- No reply is posted without a button click (panel) or a second explicit API call (Rovo/MCP)
- No triage change is applied without "Apply triage" being clicked
- No MCP reply is published without panel approval by a JSM agent
- The analysis result (intent, urgency, draft) is always shown to the agent before any action

---

## Tests (TESTED)

Approval enforcement is covered across multiple test files:

| Test file | Coverage |
|---|---|
| `resolver.test.ts` (13 tests) | Panel permission checks, postReply, applyTriage, undoTriage, getMcpApproval, decideMcpApproval |
| `actions.test.ts` (34 tests) | Rovo two-step, token binding, atomic claim, MCP approval workflow |
| `mcp-approval.test.ts` (6 tests) | MCP state machine, concurrent claims, expiry |

---

## Known limitations

- The panel's "Approve and reply" button is the only enforcement for the panel path. If the resolver is called directly (not through the panel), the permission check still runs, but the agent has bypassed the review UI. (INSPECTED — the permission check is server-side)
- Rovo token approval relies on the Rovo agent's instructions to show the text to the user before calling step 2. The token guarantees text integrity but not that a human saw it. (INSPECTED — documented in `confirm.ts`)
- MCP approval expiry (15 min) may not be sufficient for all workflows. (INFERRED)

---

## Related documents

- [Rovo Agent](rovo-agent.md)
- [MCP tools](mcp-tools.md)
- [Security model](../security/security-model.md)
- [ADR-002: Human approval](../decisions/ADR-002-human-approval.md)
