# Changelog

All notable changes to SupportPilot AI are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### Planned
- Atlassian Forge app deployed to production environment
- Live AI model integration (replacing deterministic demo logic)
- Jira Service Management: write approved replies back to real requests
- Rovo agent actions: `analyseIssue` and `postApprovedReply`
- Knowledge base, Customers, Analytics and Settings pages (full implementation)
- Open Agentic Web submission (`.json` agent manifest + browser runtime)

---

## [0.3.0] — 2026-12-01

### Security
- Added `.env` to `.gitignore` before any push; no credentials were ever committed to the public repository (`chore: ignore .env files before push`, `8f43baf`)

### Fixed
- Forge issue panel migrated from legacy `function:` format to UI Kit direct API calls; `forge deploy` now completes without errors (`31e4303`)
- Resolver function keys aligned with manifest action names

### Changed
- `manifest.yml` restructured: scopes reduced to `read:jira-work`, `write:jira-work`, `read:jira-user`, `read:servicedesk-request`, `write:servicedesk-request`; removed destructive scopes (`delete:project`, `manage:project`, `delete:sprint`)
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
