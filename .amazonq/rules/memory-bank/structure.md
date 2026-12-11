# SupportPilot AI — Project Structure

## Repository Layout

```
radio-reply-workspace/
├── forge/                  # The installed Atlassian Forge app (submitted to Codegeist 2026)
│   ├── src/
│   │   ├── frontend/
│   │   │   └── index.tsx       # Copilot panel UI (Forge UI Kit / @forge/react)
│   │   ├── actions.ts          # Rovo and MCP action handlers (analyseIssue, postApprovedReply, requestReplyApproval, publishMcpApprovedReply)
│   │   ├── actions.test.ts     # Vitest tests for Rovo and MCP actions (34 tests)
│   │   ├── ai.ts               # Deterministic fallback rules + sample KB articles
│   │   ├── analysis.ts         # Main analysis entry point: prompt, LLM call, validation, fallback
│   │   ├── analysis.test.ts    # Vitest tests for analysis (40 tests)
│   │   ├── confirm.ts          # HMAC-signed confirmation token for Rovo two-step posting
│   │   ├── grounding.test.ts   # Vitest tests for grounding/sources (38 tests)
│   │   ├── jira.ts             # Jira REST calls: read request, post comment, apply/undo triage
│   │   ├── mcp-approval.ts     # Short-lived MCP approval record, one-time decision and publish claim
│   │   ├── mcp-approval.test.ts # Vitest tests for MCP approval state machine (6 tests)
│   │   ├── mcp-approval-view.ts # Type definitions and response parser for MCP approval state (panel)
│   │   ├── mcp-approval-view.test.ts # Vitest tests for MCP approval view parser (11 tests)
│   │   ├── resolver.ts         # Forge resolver: panel bridge functions (analyse, postReply, applyTriage, undoTriage, getMcpApproval, decideMcpApproval)
│   │   ├── resolver.test.ts    # Vitest tests for resolver functions (13 tests)
│   │   ├── sources.ts          # Grounding: KB articles, similar resolved requests, sample fallback
│   │   └── util.ts             # Shared helpers: withTimeout, customerFirstName, escapeDelimiters
│   ├── manifest.yml            # Forge app manifest: modules, functions, permissions, scopes
│   ├── package.json            # Forge app dependencies (@forge/api, @forge/llm, etc.)
│   ├── tsconfig.json           # TypeScript config for Forge runtime
│   ├── tsconfig.test.json      # TypeScript config for Vitest
│   ├── vitest.config.ts        # Vitest configuration
│   ├── eslint.config.js        # ESLint config (flat config)
│   ├── REVIEW_GUIDELINES.md    # Rules every change under forge/ must keep (human and CodeRabbit)
│   └── README.md               # Forge-specific architecture and deployment docs
│
├── src/                    # Separate web prototype (NOT connected to Jira; demo only)
│   ├── components/
│   │   ├── mock/               # Mock/demo UI components
│   │   └── ui/                 # shadcn/ui component library (Radix UI + Tailwind)
│   ├── hooks/                  # React hooks (use-mobile)
│   ├── lib/                    # Utilities: error capture, formatting, cn helper
│   ├── mock/
│   │   └── scenarios.ts        # Sample/mock data for the prototype
│   ├── routes/                 # TanStack Router file-based routes
│   └── test/                   # Vitest + Testing Library tests
│
├── docs/                   # Screenshots and judge/competitor docs
├── public/                 # Static assets and demo materials/videos
├── .amazonq/rules/         # Amazon Q rules and memory bank
├── manifest.yml            # (inside forge/) Forge app manifest
├── package.json            # Root: web prototype (TanStack Start + Vite)
├── vite.config.ts          # Vite config for the web prototype
├── vitest.config.ts        # Vitest config for the web prototype
└── README.md               # Main project README
```

## Core Components & Relationships (Forge App)

### Data Flow

```
JSM Request
    │
    ▼
resolver.ts / actions.ts          ← entry points (panel vs Rovo)
    │
    ├──► jira.ts (asUser)         ← read issue, summary, description, reporter comments
    │
    ├──► sources.ts (asUser)      ← parallel: KB articles + similar resolved requests
    │         └── ai.ts           ← sample articles fallback
    │
    ├──► analysis.ts              ← build prompt, call Claude Haiku via @forge/llm
    │         ├── util.ts         ← escapeDelimiters, customerFirstName, withTimeout
    │         └── ai.ts           ← deterministic fallback if LLM fails/invalid
    │
    └──► frontend/index.tsx       ← render panel (UI Kit)
              └── resolver.ts     ← postReply, applyTriage, undoTriage (asApp writes)
```

### Rovo Two-Step Posting

```
Rovo Agent
    │
    ├── actions.analyseIssue      → analysis.ts (same path as panel)
    │
    └── actions.postApprovedReply
          ├── Step 1 (no token)   → confirm.ts issueToken() → return replyToConfirm + token
          └── Step 2 (with token) → confirm.ts verifyToken() → jira.ts postReply (asApp)
                                    KVS atomic claim (storage:app) prevents replay
```

### MCP Four-Step Approval

```
MCP Client
    │
    ├── actions.requestReplyApproval  → mcp-approval.ts createMcpApproval()
    │                                   KVS stores pending reply (15 min TTL)
    │                                   returns approvalId — never posts
    │
    ├── [JSM agent opens panel]       → resolver.getMcpApproval() → mcp-approval.ts
    │   [agent approves/rejects]      → resolver.decideMcpApproval() → mcp-approval.ts decideMcpApproval()
    │
    └── actions.publishMcpApprovedReply
          → mcp-approval.ts claimMcpPublication() (same-user + FAIL_IF_EXISTS)
          → jira.ts postReply (asApp)
          → mcp-approval.ts completeMcpPublication()
```

## Architectural Patterns

- **Human-in-the-loop**: no write operation executes without an explicit agent action (button click or Rovo approval)
- **asUser / asApp split**: `readAs()` uses `asUser()` for normal reads and falls back to `asApp()` only when no user context exists (for example, the Rovo path). A 401/403 returned by `asUser()` does not trigger that fallback. Knowledge-base and past-request searches use `asUser()` only and return empty results when there is no user context. Writes always use `asApp()` (SupportPilot AI authorship).
- **Fail-closed**: content moderation blocks → "Needs manual review"; LLM failure → deterministic fallback; both always require agent approval before posting
- **Prompt injection defence**: all untrusted text wrapped in XML data blocks; delimiter look-alikes escaped via `escapeDelimiters`; JQL key-term validation (letters/digits/hyphens only, max 30 chars, max 6 terms)
- **Idempotent posting**: duplicate-check before posting (same text + visibility already on request); Rovo token claimed atomically in KVS before posting
- **Timeout isolation**: each external call (KB search, JQL search) wrapped in `withTimeout` (4 s); a slow/failing source is skipped, not fatal
