# SupportPilot AI — MCP Tools

**Status:** Current (INSPECTED; end-to-end NOT VERIFIED)  
**Last updated:** 2026-12-11  
**Evidence:** `forge/src/actions.ts`, `forge/src/mcp-approval.ts`, `forge/src/mcp-approval-view.ts`, `forge/manifest.yml`

---

## Overview

SupportPilot exposes three tools through Atlassian's `rovo:mcp` module. These tools allow external MCP clients to analyse JSM requests and propose replies, but they cannot post without explicit human approval in the Jira issue panel.

**Important:** MCP tools are implemented and unit-tested. End-to-end operation with a real MCP client has not been verified. Atlassian classifies third-party MCP client connections as a Preview feature. A site or organisation admin must enable the tools before use.

---

## Manifest declaration (INSPECTED)

```yaml
rovo:mcp:
  - key: supportpilot-mcp
    name: SupportPilot MCP
    tools:
      - analyse-issue
      - request-reply-approval
      - publish-approved-reply
```

MCP endpoint: `https://mcp.atlassian.com/forge/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7`

---

## Four-step approval flow

```mermaid
sequenceDiagram
    participant Client as MCP Client
    participant Action as actions.ts
    participant KVS as Forge KVS
    participant Panel as JSM Panel
    participant Agent as JSM Agent
    participant Jira as Jira REST

    Client->>Action: request-reply-approval(issueKey, body, visibility)
    Action->>Action: Validate input, check agent permission
    Action->>KVS: createMcpApproval() — store pending reply (15 min TTL)
    Action-->>Client: {approvalId, status: "approval_required"}
    Note over Client: Nothing posted yet

    Agent->>Panel: Opens JSM request
    Panel->>KVS: getMcpApproval(issueKey)
    KVS-->>Panel: pending approval card
    Panel-->>Agent: Shows exact text and audience
    Agent->>Panel: Clicks "Approve exact text"
    Panel->>KVS: decideMcpApproval(approvalId, "approved")

    Client->>Action: publish-approved-reply(approvalId)
    Action->>KVS: claimMcpPublication() — same-user + FAIL_IF_EXISTS
    Action->>Jira: GET mypermissions (asUser) — re-check agent permission
    Action->>Jira: GET comments — duplicate check
    Action->>Jira: POST comment (asApp)
    Action->>KVS: completeMcpPublication("posted")
    Action-->>Client: {status: "posted", posted: true}
```

---

## Tool contracts

### analyse-issue

**Verb:** GET  
**Input:**
```
issueKey: string  # required, e.g. "IT-17"
```
**Output:** `AnalysisResult` — same as panel analysis.  
**Auth:** Runs as the MCP user. Falls back to `asApp()` for Jira reads when no user context. KB/past-request searches return empty without user context.

---

### request-reply-approval

**Verb:** CREATE  
**Input:**
```
issueKey:   string   # required
body:       string   # required, max 32000 chars
visibility: string   # required: "internal" | "public"
```
**Output:**
```json
{
  "status": "approval_required",
  "posted": false,
  "approvalId": "<uuid>",
  "issueKey": "IT-17",
  "visibility": "internal",
  "expiresAt": 1733952000000,
  "message": "Nothing was posted. Open this Jira request..."
}
```

**What this tool does:**
- Validates input
- Checks that the requesting user is a JSM agent with comment permission
- Stores the exact proposed reply, request key, visibility, requester account ID, and expiry in Forge KVS
- Returns an `approvalId` for use in `publish-approved-reply`

**What this tool does NOT do:**
- Post any comment to Jira
- Approve the reply
- Bypass the panel review step

**Constraints:**
- Only one active approval per issue at a time. A new request replaces an expired, rejected, or published one; it fails if an active pending/approved approval exists.
- The approval expires after 15 minutes.

---

### publish-approved-reply

**Verb:** CREATE  
**Input:**
```
approvalId: string  # required — UUID from request-reply-approval
```
**Output (success):**
```json
{
  "status": "posted",
  "posted": true,
  "issueKey": "IT-17",
  "visibility": "internal"
}
```

**Pre-conditions (all must be true):**
1. `approvalId` exists and has not expired
2. A JSM agent approved it in the panel (`decideMcpApproval` was called with `"approved"`)
3. The calling MCP user is the same Atlassian account that approved it in the panel
4. The calling user still has `SERVICEDESK_AGENT` and `ADD_COMMENTS` permissions
5. The approval has not already been published or claimed

**What is posted:** The exact text and visibility stored at `request-reply-approval` time. The MCP client cannot change the text or visibility.

---

## MCP approval state machine (INSPECTED)

```mermaid
stateDiagram-v2
    [*] --> pending: createMcpApproval()
    pending --> approved: decideMcpApproval("approved")
    pending --> rejected: decideMcpApproval("rejected")
    pending --> expired: expiresAt reached
    approved --> publishing: claimMcpPublication() claimed
    publishing --> published: completeMcpPublication("posted")
    publishing --> uncertain: Jira timeout/5xx
    approved --> published: completeMcpPublication("already_exists")
    rejected --> [*]
    expired --> [*]
    published --> [*]
```

**States:**

| State | Meaning |
|---|---|
| `pending` | Stored, waiting for panel review |
| `approved` | Agent approved in panel; ready to publish |
| `rejected` | Agent rejected in panel; cannot publish |
| `publishing` | Publication claim held; Jira call in progress |
| `published` | Successfully posted (or duplicate detected) |
| `uncertain` | Publication outcome unknown; claim kept |
| `expired` | TTL elapsed before decision |

**KVS keys used:**

| Key pattern | Content | TTL |
|---|---|---|
| `mcp:active:{issueKey}` | Active approval ID | 15 min |
| `mcp:request:{id}` | `PendingMcpReply` record | 15 min |
| `mcp:decision:{id}` | `McpDecision` record | 15 min |
| `mcp:publishing:{id}` | Publication claim | 15 min |
| `mcp:result:{id}` | `McpPublicationResult` | 15 min |
| `mcp:creating:{issueKey}` | Creation lock | 1 min |

Forge may retain expired records for up to 48 hours before deletion.

---

## Security properties (INSPECTED)

- **Text immutability:** The MCP client cannot change the approved text or visibility after `request-reply-approval`. The `publish-approved-reply` tool only accepts the `approvalId`; it reads the stored text from KVS.
- **Same-user enforcement:** Only the Atlassian account that approved in the panel can publish. `claimMcpPublication()` checks `decision.accountId === accountId`.
- **Permission re-check:** Agent permissions are verified again at publish time, not just at request time.
- **Atomic claim:** `publishingKey` is set with `FAIL_IF_EXISTS`. Concurrent publish calls cannot both succeed.
- **Uncertainty handling:** On Jira timeout or 5xx, the claim is kept and `publication_unknown` is returned. The client is told to check the request before retrying.
- **Definite failure release:** On a Jira 4xx, the claim is released so the user can retry.

---

## Data stored in Forge KVS

For each MCP approval, Forge KVS temporarily holds:
- Proposed reply text
- Jira request key
- Visibility (`internal` or `public`)
- Requesting Atlassian account ID
- Approving Atlassian account ID (after panel decision)
- Timestamps and decision/publication status

This data is stored for 15 minutes. Forge may retain expired records for up to 48 hours before deletion. See [PRIVACY.md](../../PRIVACY.md).

---

## Tests (TESTED)

6 tests in `forge/src/mcp-approval.test.ts` and 11 tests in `forge/src/mcp-approval-view.test.ts`. The `actions.test.ts` file includes 5 MCP-specific tests:

- Requesting approval stores reply and never posts
- Refuses approval requests from non-agents
- Cannot publish until agent approves; then posts once as the same agent
- Refuses publication by a different agent
- Concurrent publish: exactly one posts
- Rejects empty, oversized, malformed-key, and unsupported-visibility requests

---

## Admin enablement (NOT VERIFIED)

To use MCP tools from an external client:
1. A site or organisation admin must enable the app's MCP tools under Atlassian Administration → Apps → Sites → Connected apps
2. The client connects to the MCP endpoint with Atlassian OAuth 2.1
3. The user must have app consent for reliable `asUser()` calls

This process has not been tested end-to-end. (BLOCKED — requires admin access and a compatible MCP client)

---

## Known limitations

- End-to-end MCP operation NOT VERIFIED. (BLOCKED)
- MCP reads do not fall back to `asApp()`. Without user context, analysis uses sample sources only.
- The 15-minute approval window may be too short for some workflows. (INFERRED)
- Only one active approval per issue at a time. A second MCP client cannot propose a reply while one is pending.

---

## Related documents

- [Human approval](human-approval.md)
- [Architecture overview](overview.md)
- [ADR-005: MCP approval gate](../decisions/ADR-005-mcp-approval-gate.md)
- [PRIVACY.md](../../PRIVACY.md)
