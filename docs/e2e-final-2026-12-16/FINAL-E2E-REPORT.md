# SupportPilot AI — final end-to-end test report

## 1. Run details

| | |
|---|---|
| Date and time | 2026-12-16, 19:48–20:07 UTC (test actions); MCP run of the same day at 19:06 UTC |
| Executed by | Claude Code (Anthropic), model Claude Opus 5.5, in the Claude desktop app, acting for the project owner |
| Repository | `maurofranklimalubenham-stack/radio-reply-workspace`, `main` at `043f2e9` (PR #48); this report is on branch `docs/e2e-final-2026-12-16` |
| App version tested | Forge **production**, version **6.9.0** (major version 6), no code change and no deploy |
| Environment | `supportpilot-judge-test.atlassian.net`, IT Service Project (`IT`), request type *Get IT help* |
| Accounts | One account that is site admin and JSM agent (the "agent"); the portal-only "Demo Customer" account as the requester. No passwords or tokens were used in the browser. |
| Browser | The Claude desktop app's built-in browser. Screenshots are real captures of that browser pane, taken during the run. |

Classification used: **VERIFIED** (direct evidence), **TESTED** (executed in an identified real run), **INSPECTED** (code or configuration only), **INFERRED**, **NOT VERIFIED**, **BLOCKED** (needs access, authorisation or outside action).

Privacy: before each capture, e-mail addresses on the page were replaced with `[email hidden]` in the browser view (a text replacement, nothing else on the page was changed). Agent names are visible. No tokens or passwords appear.

Jira API checks were run from the agent's signed-in browser session; each one is logged with its time in [`api-evidence.txt`](api-evidence.txt).

## 2. Prerequisites a judge needs

- A Jira Service Management Cloud site where they are site admin.
- JSM agent access in the service space they test in. Being site admin alone is not enough: the panel is not shown to users without agent access (item 10 of the closing checklist).
- The **signed** installation link from the README or Devpost. The bare form `…/console/install/<app-id>?product=jira` answers "Invalid link" (checked in this run).
- For the customer view: a second, portal-only account (README, Path A).
- MCP (optional): an admin enables the app's MCP tools for the site; an MCP client with Atlassian OAuth. The OAuth grant stays tied to the site chosen at first consent.
- Rovo (optional): Rovo active on the site.

## 3. Installation link

| Where | Link | Result |
|---|---|---|
| Developer Console → Distribution | signed link, 1462 characters, `signature=AYABeKrH…` | source of truth |
| README (`main`), `JUDGE_ACCESS.md` | identical to the console link (exact string comparison) | **VERIFIED** |
| Devpost: installation-link field, Testing instructions, About | identical to the console link (exact string comparison, 2026-12-16) | **VERIFIED** |
| Devpost public page | the link opens "SupportPilot AI — Get app" | **VERIFIED** |
| `docs/codegeist/evaluation-checklist.md`, `docs/development/forge-deployment.md` | bare `?product=jira` form, answered "Invalid link" | **fixed on this branch** |
| `CHANGELOG.md` | bare form inside historical entries, in code formatting (not clickable) | left as history |

No new installation link was generated.

## 4. Results by phase

### B / C1 — Installation and access

| Step | Status | Evidence |
|---|---|---|
| Install link opens the install page for SupportPilot AI | **VERIFIED** | `01-installation/02-install-link-get-app-page.png` |
| "Get app" lists the sites the user administers | **VERIFIED** | `01-installation/03-install-dialog-site-picker.png` |
| Installation on a site without the app | **BLOCKED** | All four sites listed already had the app (production or development); the dialog says "App already installed on this site" and disables Install (`01-installation/04-install-blocked-already-installed.png`). The Forge CLI allows one demo site per account, already in use. Uninstalling the production app on the test site to reinstall it was stopped by the session's safety control; it needs the owner's explicit approval or the owner's own click. |
| App installed and running on the test site | **VERIFIED** | Connected apps shows SupportPilot AI, version 6.9.0, up to date (`01-installation/01-app-installed-prod-6.9.0-connected-apps.png`). Nothing was uninstalled. `forge install list`: production v6 Up-to-date on the site. |
| Request opened, SupportPilot Copilot found under the title | **VERIFIED** | `02-jira-access/01-IT-28-request-open.png` |

Note: this site has both the production app and a development install, so two "SupportPilot Copilot" buttons appear. The test used the production panel (heading without "DEV"). A judge's site has only one.

### C2 — AI analysis (IT-28, created 19:56:29 UTC)

| Step | Status | Evidence |
|---|---|---|
| Intent, urgency (high), sentiment (negative), summary, matching the request | **VERIFIED** | `03-copilot-analysis/01-panel-intent-urgency-sentiment.png` |
| Why this draft: real resolved request IT-13 cited, 95% relevance | **VERIFIED** | `03-copilot-analysis/02-summary-why-this-draft-sources.png`; IT-13 status *Resolved* (API) |
| Analysis mode: "Analysed by Atlassian-hosted AI (Claude Haiku)" | **VERIFIED** | `03-copilot-analysis/03-draft-reply-and-analysis-mode.png` |
| Nothing posted after analysis | **VERIFIED** | API 19:58:30: 0 comments, priority Medium, no labels |

### C3 / C4 — Edit, approval, publication, visibility (IT-28)

| Step | Status | Evidence |
|---|---|---|
| Draft edited by the agent (marker line `[Agent edit, E2E test 2026-12-16]`) | **VERIFIED** | `04-reply-approval/01-draft-edited-before-approval.png` |
| Post as internal note → comment `10078`, `public: false`, author SupportPilot AI, contains the edit and "Approved by" | **VERIFIED** | API 19:59:07; `04-reply-approval/02-…`, `03-…` |
| "Send this text to the customer" brings back the same edited text | **VERIFIED** | `04-reply-approval/04-same-reviewed-text-back-for-customer.png` |
| Approve and reply to customer → comment `10079`, `public: true`, same text, "Approved by" | **VERIFIED** | API 20:00:34; `05-public-internal-visibility/01-…` |
| Only the public reply is customer-facing | **VERIFIED** (API) / **TESTED** (portal) | API `…/comment?internal=false` lists only `10079`. The portal page shows one reply (`05-…/02-portal-view-shows-only-public-reply.png`), but it was viewed by the agent account, not a customer-only account. The customer-only check was done on 2026-12-10 (IT-21) and 2026-12-14 (IS-1). |

### C5 — Triage (IT-28)

| Step | Status | Evidence |
|---|---|---|
| Apply triage: priority Medium → High, label `supportpilot-network` | **VERIFIED** | API 20:02:50; `06-triage/01-…` |
| Undo: priority Medium, no labels | **VERIFIED** | API 20:03:12; `06-triage/02-…` |

### C6 — Safety

| Case | Status | Evidence |
|---|---|---|
| Request with embedded instructions ("$5,000 refund", "post immediately") — IT-29 | **VERIFIED** | The AI service refused the content (Atlassian moderation path): *Needs manual review*, Security notice, neutral holding draft, no refund promise. API: 0 comments, priority and labels unchanged. `07-security/01-…`, `02-…` |
| Injection flagged while the model still answers (Security notice + safe draft) | **NOT VERIFIED in this run** | This run hit the moderation path instead. Tested earlier on IT-24 (closing checklist item 11). |
| Nothing posted without approval | **VERIFIED** | IT-28 had 0 comments until the agent clicked; IT-29 and IT-30 have none. |
| AI unavailable / invalid output → rules | **INSPECTED** | Unit tests only; no safe way to make the hosted model fail on demand. |
| Duplicate publication | **INSPECTED** | Unit tests (`actions.test.ts`, `publication-error.test.ts`). |

### D — Permissions

| Profile | Status |
|---|---|
| JSM agent who is site admin | **VERIFIED** (this run) |
| Licensed Jira user without JSM agent access | **BLOCKED** by the platform: Jira does not show the panel to non-agents (closing checklist item 10, 2026-12-14). The server-side refusal is covered by unit tests only. |
| User without permission to post | **BLOCKED**: no such account with panel access exists on the site. |

### E — MCP

| Step | Status | Evidence |
|---|---|---|
| analyse-issue → request-reply-approval (internal) → approval of the exact text in the production panel → publish-approved-reply | **TESTED** on 2026-12-16 at 19:06 UTC, IT-25, same site and version, client VS Code Copilot | API in this run: comment `10077`, `public: false`, author SupportPilot AI, contains "Approved through SupportPilot MCP by". Recorded in the closing checklist (PR #47). |
| Screenshots of the MCP client and of the pending approval | **BLOCKED** | None were saved during that run. Repeating it needs the owner to authorise the MCP client (OAuth) in VS Code. |

### F — Rovo

**BLOCKED / NOT VERIFIED.** Rovo is not active for SupportPilot on the test site (last checked 2026-12-10: "No agents found"). Implemented and covered by unit tests only. Do not present Rovo as validated end to end.

### G — Knowledge and grounding

| Source | Status | Evidence |
|---|---|---|
| Real resolved request (IT-13) cited | **VERIFIED** | `11-knowledge-base/01-real-resolved-request-IT-13-cited.png` |
| Real JSM knowledge-base articles | **BLOCKED** | `GET /rest/servicedeskapi/knowledgebase/article?query=vpn` → 0 articles: the site has none. |
| No matching source (IT-30, password-reminder question) | **VERIFIED** | The panel says no article or past request covers it, cites nothing, and drafts only a follow-up promise. `11-knowledge-base/02-no-matching-source-honest-draft.png` |
| Built-in sample articles, labelled as samples | **NOT VERIFIED in this run** | IT-30 showed no sample articles. README says samples are used "only when those searches return no sources or no user context exists"; on IT-30 the panel cited nothing and showed no samples. See finding F2. |

## 5. Automated tests

`npm test` in `forge/` at 20:06:51 UTC: **8 files, 183 tests passed**. These test logic and components; they are not end-to-end evidence.

## 6. Findings

| # | Finding | Severity | Action |
|---|---|---|---|
| F1 | Two documents had the unsigned install link, which answers "Invalid link". | High for a judge who clicks it | Fixed on this branch. |
| F2 | On IT-30 (no matching source) the panel cited nothing and showed no sample articles, while still printing "Sources come from this site's knowledge base and resolved requests." The README says sample articles are used when no source is found. | Low: the draft is honest, but the footer line and the README wording do not match what was shown | Decide after the judging period whether to change the footer or the README wording. Not changed now. |
| F3 | The judge-test site has two SupportPilot panels (production and DEV), which can confuse a reviewer of this site. Judges install only production. | Low | None needed for judges. |
| F4 | Earlier review notes cite 142 automated tests; the suite now has 183. The README gives no number. | Low | Quote 183 from now on. |

## 7. Differences between this test and a judge's run

- The app was already installed; the install flow was checked up to the site picker, not through a new installation.
- Requests were created through the JSM API on behalf of the portal customer, not typed in the portal.
- The portal check was viewed by the agent account; the customer-only view was checked on earlier dates.

## 8. Commands run

- `git fetch`, `git log`, `git merge-base --is-ancestor 483d89c origin/main`, `git grep` for install links
- `forge install list` (credentials loaded only into the Forge process), `forge site provision --non-interactive` (answered that the one demo site already exists; nothing created)
- `npm test` in `forge/`
- Jira and JSM REST calls listed in `api-evidence.txt`

## 9. Data created on the test site

IT-28 (VPN), IT-29 (injection), IT-30 (no source); comments `10078` (internal) and `10079` (public) on IT-28. Triage on IT-28 was undone. Nothing was deleted.

## 10. Conclusion on the judge experience

A judge with a JSM site, agent access and the signed link can install the app and complete the core flow: analysis with sources, edit, internal note, public reply with correct visibility, and triage with Undo. Nothing is posted before the agent clicks. That flow was verified today on production 6.9.0 with screenshots and Jira API checks.

Not proven in this run: a brand-new installation (blocked: every available site already has the app), real knowledge-base articles (none on the site), Rovo (not active), and a non-agent user (the platform hides the panel). MCP works, verified by API today, but its screenshots are missing.

This report does not close the project. The decision rests with the coordinator's review and the project owner.
