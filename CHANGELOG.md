# Changelog

All notable changes to SupportPilot AI are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### To do before 22 December 20:00
- Replace demo video (YouTube `H0t74JVjfzM`) with recording of Forge panel working in JSM
- Make "SupportPilot AI Legal" page public (Share → anyone with link)
- Optional: enable Rovo, test agent, select Best Agents bonus

### Submitted
- Devpost status: **SUBMITTED** — editable until 22 December 20:00
- GitHub repository set to public
- Installation link in submission: `https://developer.atlassian.com/console/install/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7?product=jira`
- Description, tagline and Built With tags updated to reflect what the app actually does

### Changed — PR #6, not yet deployed
- **Rovo posting is race-free** (`actions.ts`): before posting, the action claims the confirmation token in Forge storage (`kvs.set` with `keyPolicy: "FAIL_IF_EXISTS"`, 1-hour TTL). Of several calls with the same token, even at the same moment, only one posts. A clear Jira failure releases the claim; a Jira timeout keeps it, so a retry cannot duplicate. The "last 100 comments" check stays as an extra check.
- **New scope `storage:app`** (required by `@forge/kvs`): the next deploy is a major version, and sites that already have the app must approve the upgrade.
- Jira read (12 s), comment read (8 s) and comment write (12 s) are time-limited; a write timeout says the outcome is unknown.
- A refusal that also mentions an outage fails closed to manual review.
- Customer display name sanitised the same way in the rules fallback as in the LLM prompt.
- Panel: a failed post keeps the edited draft; posting again skips a reply that is already on the request.
- Confirmation token refused at its exact expiry millisecond; `extractJson` matches braces; Rovo posts record "Approved in Rovo by @user".
- Lint runs from a clean install (ESLint config and dev dependencies in `forge/`); CI uses Node 22 and runs lint; `.gitattributes` forces LF line endings.

---

## [4.1.0] — 2026-12-02 — Hardening from adversarial judge tests (PR #4 + PR #5)

### Security
- **Rovo confirmation token** (`confirm.ts`): HMAC now signs `JSON.stringify([key, expiresAt, text])` instead of a template literal — a key with an embedded newline could previously shift text into the expiry field and produce a token that never expires
- **Rovo confirmation token**: `issueKey` is validated against `/^[A-Z][A-Z0-9_]*-\d+$/` before signing
- **Replay protection** (`actions.ts`, `jira.ts`): before posting, `hasCommentWithText` reads the last 100 comments and refuses to post the same text twice on the same request; uses the existing `read:jira-work` scope — no reinstall required
- **Prompt injection** (`analysis.ts`): `reporter.displayName` (set by portal customers) now enters the prompt inside `<customer_request>`, escaped and limited to 40 characters; previously it was interpolated outside the data block
- **`escapeDelimiters`** now also catches `< /customer_request>` (space before the slash)
- **Fail-closed moderation** (`analysis.ts`): only `LlmOutputError` (our own output checks) and transient service errors (timeout, network, 429, 5xx) use the rules fallback; any other error — including content moderation with an unrecognised message — returns "Needs manual review" instead of running rules over potentially blocked text
- **Closed-list flags**: any non-empty flag from the model maps to a single fixed `INJECTION_FLAG` string; model wording never reaches the panel

### Fixed
- Overlong draft (`analysis.ts`): a draft exceeding 2 000 characters now triggers `LlmOutputError` and falls back to rules, instead of being silently truncated and shown as a valid LLM reply
- Duplicate citations merged, keeping the highest relevance
- `intent`, `summary` and `reasoning` clipped to 80 / 400 / 600 characters respectively
- CRLF line endings (`jira.ts`): `\r\n` and `\r` are normalised before splitting into ADF paragraphs
- Empty paragraphs dropped from ADF output
- Replies over 32 000 characters refused before calling Jira (Jira's comment limit is 32 767)

### Added
- `LlmOutputError` class distinguishes our own output checks from external service errors
- `TRANSIENT_ERROR` regex covers timeout, network, rate-limit and 5xx patterns
- `hasCommentWithText` exported from `jira.ts` for replay detection
- `buildReplyAdf` exported from `jira.ts` (was inline in `postReply`)
- `MAX_REPLY_CHARS` constant (32 000) exported from `jira.ts`
- `ISSUE_KEY_PATTERN` exported from `confirm.ts`
- Panel footer updated: moderation/unknown-error path now reads "Held for manual review: the AI service refused or could not process this request"
- Panel citation section: added sample-KB disclaimer — "Sources come from a built-in sample knowledge base. Check details such as refund windows against your own policies before approving."
- 12 new tests; 36/36 pass
- `SUPPORTPILOT_CONFIRM_SECRET` configured in production and development environments

### Deployed
- `forge deploy -e production` from `main` (`6c4c56d`); published as version **4.1.0**
- No permission changes — existing installations updated automatically, no `install --upgrade` required
- Verified on `supportpilot-mauro.atlassian.net` and `supportpilot-judge-test.atlassian.net`

---

## [0.4.0] — 2026-12-01 — Production validated

### Validated
- Panel tested end-to-end on `supportpilot-mauro.atlassian.net`, request NS-1 ("Charged twice for annual renewal")
- Loads automatically on request open; displays intent ("Billing — duplicate charge / refund"), urgency (urgent), sentiment (negative), summary, reasoning and three knowledge-base citations
- Draft reply is editable before approval
- "Approve and post reply" posts the reply as a public comment signed by "SupportPilot AI"; nothing is posted before the button is clicked
- "Re-analyse" reruns the analysis correctly
- `forge deploy -e production --approve MAJOR_VERSION_RULE` succeeded; app version 3.0.0 live
- `forge install --upgrade -e production` completed on `supportpilot-mauro.atlassian.net`

### Changed
- Scopes reduced to `read:jira-work`, `write:jira-work` only; `read:servicedesk-request` and `write:servicedesk-request` removed
- `.gitignore` updated to exclude `.mcp.json`, `dotenv_guard.py`, `build-log-*.txt` and `SupportPilot AI Legal.html`

### Known limitation
- Rovo agent not yet tested: Rovo not enabled on the test site; step 4 removed from testing instructions until confirmed
- Atlassian starts billing Rovo by usage on 3 December 2026; verify no card is attached at admin.atlassian.com → Billing before enabling

### Submission — Devpost fields drafted
- Track: Apps for Business Teams
- Track justification, Forge experience, AI tools used fields drafted and ready to paste
- Bonus prize: left as "Make a selection"
  - Best Marketplace published app: skipped — submitting to Marketplace disables the installation link that judges use; risk to main submission outweighs the $1,500 prize
  - Best Agents: viable if Rovo is enabled and tested before 22 December
- Installation link: generated and available — `https://developer.atlassian.com/console/install/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7`

---

## [0.3.0] — 2026-12-01

### Security
- Added `.env` to `.gitignore` before any push; no credentials were ever committed to the repository (`8f43baf`)

### Fixed
- Forge issue panel rewritten in UI Kit 2 (`@forge/react` + `@forge/bridge`); replaced legacy `@forge/ui` that caused the panel to hang on load
- Jira API responses with nested ADF blocks now parsed correctly via `adfToText` in `forge/src/jira.ts`
- Rovo action function keys aligned with manifest; each action has its own Forge function entry
- Panel resolver uses `context.extension.issue.key`; works without user input

### Changed
- `forge/src/panel.tsx` removed; replaced by `forge/src/frontend/index.tsx` (UI Kit 2 React component)
- `forge/src/resolver.ts` serves only the panel (`analyse` + `postReply`)
- `forge/src/actions.ts` added: Rovo action handlers as separate exported functions
- `forge/src/jira.ts` added: `fetchIssue`, `analyseIssue`, `postReply` with robust ADF parsing
- `manifest.yml`: `resource: main` + `render: native` for UI Kit 2; actions split into `analyse-action` and `post-action`
- Forge runtime set to `nodejs22.x`

---

## [0.2.0] — 2026-12-01

### Added
- **Atlassian Forge app** scaffolded for Codegeist 2026 (`feat: add Forge app`, `38fb486`)
  - `forge/manifest.yml` with `jira:issuePanel` module ("SupportPilot Copilot") and `rovo:agent` module ("SupportPilot Agent")
  - `forge/src/panel.tsx` — UI Kit panel rendered inside every JSM request; shows intent, urgency, sentiment and a draft reply
  - `forge/src/resolver.ts` — Forge resolver handling `analyse-issue` and `post-approved-reply` actions; all Jira access via `api.asApp().requestJira()` with no external credentials
  - `forge/src/ai.ts` — deterministic analysis engine (keyword-based intent, urgency and sentiment classification); clearly labelled as demo logic, no external AI service called
  - `forge/package.json` and `forge/tsconfig.json`
  - `forge/README.md` with setup, deploy and install instructions
- App ID registered in Atlassian Developer Console: `1cbc8ec6-d4e4-403e-a044-b137f10f2cf7`
- Codegeist 2026 submission created on Devpost (submission ID `1328955`)

---

## [0.1.0] — 2026-12-01

### Added
- **Web prototype** built with Lovable (TanStack Start, React, TypeScript, Tailwind CSS)
- App shell with left navigation, top bar, workspace switcher and "Demo workspace" indicator
- **Dashboard** — open, waiting and resolved conversation counts; average first-response time; CSAT; activity chart
- **Inbox** — searchable and filterable conversation list; status, priority, channel and customer labels; unread indicators; conversation detail panel with message history, customer context, internal notes, assignment and priority/status controls; reply composer
- **AI Copilot panel** — conversation summary, intent classification, urgency, sentiment, suggested reply with knowledge-base citations; insert-draft, regenerate and mark-as-helpful actions; all outputs clearly labelled "Demo mode — simulated"
- **Service layer** — `src/services/ai.ts` (AI adapter interface + demo implementation) and `src/services/atlassian.ts` (Atlassian/Jira adapter stub, not connected); explicit integration seams for future Forge wiring
- **Domain model** — `src/domain/types.ts` with `Conversation`, `Message`, `Customer`, `KBArticle` and related types
- **Seeded demo data** — `src/data/seed.ts` with realistic conversations, customers and knowledge-base articles
- Route stubs for Knowledge base, Customers, Analytics and Settings (pages pending full implementation)
- Responsive mobile layout; accessible labels and keyboard-friendly interactions
- `src/store/workspace.tsx` — local state persistence for demo changes
- Deployed to [radio-reply-workspace.lovable.app](https://radio-reply-workspace.lovable.app)
- README with product goal, competition context and local development instructions

---

*Tagline: "Resolve faster. Respond smarter."*
