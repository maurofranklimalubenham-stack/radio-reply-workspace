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
