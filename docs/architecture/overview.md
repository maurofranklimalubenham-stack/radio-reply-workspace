# SupportPilot AI — Architecture Overview

**Status:** Current (INSPECTED)  
**Last updated:** 2026-12-11  
**Evidence:** `forge/manifest.yml`, `forge/src/`, `forge/package.json`

---

## System overview

SupportPilot AI is an Atlassian Forge app that adds an AI copilot panel to Jira Service Management (JSM) requests. It reads a customer request, retrieves grounding sources from the site's own knowledge base and resolved requests, calls Claude Haiku through Atlassian's Forge LLMs API, and presents a draft reply for a human agent to review and approve. Nothing is posted until the agent explicitly approves.

The repository contains two independent sub-projects:

| Sub-project | Location | Connected to Jira? |
|---|---|---|
| **Forge app** (submitted) | `forge/` | Yes — installed on any JSM site |
| **Web prototype** (demo only) | `src/` | No — hard-coded sample data |

This document covers the Forge app only.

---

## Component map

```
┌─────────────────────────────────────────────────────────────────┐
│  Atlassian Forge Runtime (nodejs22.x)                           │
│                                                                 │
│  ┌──────────────────┐    ┌──────────────────────────────────┐  │
│  │  Panel UI        │    │  Resolver (backend)              │  │
│  │  index.tsx       │◄──►│  resolver.ts                     │  │
│  │  (@forge/react)  │    │  analyse / postReply             │  │
│  └──────────────────┘    │  applyTriage / undoTriage        │  │
│                          │  getMcpApproval / decideMcp      │  │
│  ┌──────────────────┐    └──────────────┬─────────────────┘  │
│  │  Rovo Agent      │                   │                      │
│  │  actions.ts      │    ┌──────────────▼─────────────────┐  │
│  │  analyseIssue    │    │  Domain logic                   │  │
│  │  postApproved    │    │  analysis.ts  sources.ts        │  │
│  │  requestApproval │    │  jira.ts      ai.ts             │  │
│  │  publishMcp      │    │  confirm.ts   mcp-approval.ts   │  │
│  └──────────────────┘    │  util.ts      mcp-approval-     │  │
│                          │               view.ts           │  │
│  ┌──────────────────┐    └──────────────┬─────────────────┘  │
│  │  MCP Tools       │                   │                      │
│  │  (rovo:mcp)      │    ┌──────────────▼─────────────────┐  │
│  │  analyse-issue   │    │  External calls                 │  │
│  │  request-approval│    │  Jira REST API (asUser/asApp)   │  │
│  │  publish-approved│    │  Forge LLMs API (Claude Haiku)  │  │
│  └──────────────────┘    │  Forge KVS (storage:app)        │  │
│                          └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Entry points

There are three entry points into the Forge app:

### 1. Issue panel (resolver.ts)

Triggered when an agent opens a JSM request and the panel loads. The panel calls resolver functions over `@forge/bridge`:

| Resolver function | Purpose |
|---|---|
| `analyse` | Fetch issue, retrieve sources, call LLM, return analysis |
| `postReply` | Post approved comment (public or internal) |
| `applyTriage` | Set priority and add label |
| `undoTriage` | Restore previous priority and remove label |
| `getMcpApproval` | Read pending MCP approval for this issue |
| `decideMcpApproval` | Approve or reject a pending MCP approval |

### 2. Rovo Agent actions (actions.ts)

Triggered by the SupportPilot Agent in Rovo chat:

| Action | Verb | Purpose |
|---|---|---|
| `analyse-issue` | GET | Analyse a JSM request |
| `post-approved-reply` | CREATE | Two-step signed posting (step 1: return token; step 2: post) |

### 3. MCP tools (actions.ts)

Exposed through `rovo:mcp` for external MCP clients:

| Tool | Verb | Purpose |
|---|---|---|
| `analyse-issue` | GET | Analyse a JSM request |
| `request-reply-approval` | CREATE | Save proposed reply for panel review (never posts) |
| `publish-approved-reply` | CREATE | Post only a panel-approved reply |

---

## Data flow: panel analysis

```mermaid
sequenceDiagram
    participant Agent as JSM Agent
    participant Panel as Panel UI
    participant Resolver as resolver.ts
    participant Analysis as analysis.ts
    participant Sources as sources.ts
    participant Jira as Jira REST API
    participant LLM as Forge LLMs (Claude Haiku)

    Agent->>Panel: Opens JSM request
    Panel->>Resolver: invoke("analyse")
    Resolver->>Jira: GET /issue/{key} (asUser)
    Jira-->>Resolver: issue data
    Resolver->>Sources: retrieveSources(issueKey, summary, text)
    Sources->>Jira: GET knowledgebase/article (asUser)
    Sources->>Jira: POST search/jql (asUser)
    Sources-->>Resolver: sources[]
    Resolver->>Analysis: analyseRequest(issueKey)
    Analysis->>LLM: chat(prompt + sources)
    LLM-->>Analysis: JSON response
    Analysis-->>Resolver: AnalysisResult
    Resolver-->>Panel: analysis + draft
    Panel-->>Agent: Shows triage, summary, draft
```

---

## Data flow: panel posting

```mermaid
sequenceDiagram
    participant Agent as JSM Agent
    participant Panel as Panel UI
    participant Resolver as resolver.ts
    participant Jira as Jira REST API

    Agent->>Panel: Clicks "Approve and reply" or "Post as internal note"
    Panel->>Resolver: invoke("postReply", {body, visibility})
    Resolver->>Jira: GET mypermissions (asUser) — agent check
    Resolver->>Jira: GET request/{key}/comment — duplicate check
    Resolver->>Jira: POST request/{key}/comment (asApp)
    Jira-->>Resolver: {id, public: boolean}
    Resolver->>Resolver: Verify returned visibility matches requested
    Resolver-->>Panel: {ok: true, visibility}
    Panel-->>Agent: "Reply sent" or "Internal note added"
```

---

## Key architectural patterns

### asUser / asApp split (INSPECTED)

All reads use `api.asUser()` so the agent only sees what they have permission to see. All writes use `api.asApp()` so comments are authored by "SupportPilot AI". The `asUser()` → `asApp()` fallback only applies when there is no user context (Rovo path); a 401/403 from `asUser()` does not trigger it.

Source: `forge/src/jira.ts` — `readAs()` and `writeAs()` helpers.

### Fail-closed defaults (INSPECTED)

| Situation | Behaviour |
|---|---|
| LLM timeout or invalid output | Deterministic rules fallback (`ai.ts`), labelled |
| Content moderation / refusal | "Needs manual review", neutral holding reply |
| Missing `jsdPublic` field | Treat comment as internal (not public) |
| Unknown urgency/sentiment from LLM | Default to `"medium"` / `"neutral"` |
| KVS write failure (not key conflict) | Return `approval_status_unknown`, post nothing |

### Idempotent posting (INSPECTED)

Before posting, the resolver checks whether the same text with the same visibility already exists on the request. This prevents duplicates after timeouts or retries. Source: `hasCommentWithText()` in `forge/src/jira.ts`.

### Timeout isolation (INSPECTED)

Every external call is wrapped in `withTimeout()` from `util.ts`. Timeouts:

| Call | Timeout |
|---|---|
| Jira issue read | 12 s |
| Comment read | 8 s |
| Comment write | 12 s |
| KB / past-request search | 4 s each |
| LLM call | Dynamic: remaining budget − 3 s margin |

---

## File responsibilities

| File | Responsibility |
|---|---|
| `src/frontend/index.tsx` | Panel UI: state machine, rendering, user interactions |
| `src/resolver.ts` | Panel bridge: validates inputs, checks permissions, delegates |
| `src/actions.ts` | Rovo and MCP entry points: validation, token handling, MCP publication |
| `src/analysis.ts` | LLM call, prompt construction, output validation, fallback |
| `src/sources.ts` | KB search, past-request search, sample fallback |
| `src/jira.ts` | All Jira REST calls: read, post, triage, permission check |
| `src/ai.ts` | Deterministic rules fallback + sample KB articles |
| `src/confirm.ts` | HMAC token for Rovo two-step posting |
| `src/mcp-approval.ts` | MCP approval state machine (KVS-backed) |
| `src/mcp-approval-view.ts` | Type definitions and response parser for panel |
| `src/util.ts` | `withTimeout`, `customerFirstName`, `escapeDelimiters` |

---

## Dependencies

### Runtime Forge packages (INSPECTED from `forge/package.json`)

| Package | Version | Purpose |
|---|---|---|
| `@forge/api` | ^8.5.1 | Jira REST, `asUser()`/`asApp()` |
| `@forge/bridge` | ^7.4.0 | Panel ↔ resolver communication |
| `@forge/kvs` | ^2.1.3 | Key-value storage (token claims, MCP approvals) |
| `@forge/llm` | ^1.1.0 | Atlassian-hosted LLM API |
| `@forge/react` | ^12.6.0 | UI Kit components |
| `@forge/resolver` | ^2.0.2 | Resolver registration |

### External services

| Service | How accessed | Data sent |
|---|---|---|
| Jira REST API | `@forge/api` (asUser/asApp) | Issue key, comment body |
| Forge LLMs (Claude Haiku) | `@forge/llm` | Prompt with escaped request text and sources |
| Forge KVS | `@forge/kvs` | Token signatures, MCP approval records |

No external HTTP calls are made outside Atlassian infrastructure for the in-app path. When an external MCP client is connected, analysis results are returned to that client and may be processed by its provider.

---

## Related documents

- [AI pipeline](ai-pipeline.md)
- [Rovo Agent](rovo-agent.md)
- [MCP tools](mcp-tools.md)
- [Human approval](human-approval.md)
- [forge/README.md](../../forge/README.md)
