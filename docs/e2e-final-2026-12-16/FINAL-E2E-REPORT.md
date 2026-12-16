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

Privacy re-check (2026-12-16, after merge of PR #49): all 20 PNG files were opened one by one. Visible personal data is limited to the developer's public name ("Mauro Frank", also on the Devpost page and the install page), the site names in the site picker (including `maurofranklimalubenham.atlassian.net`), and the demo account "Demo Customer". E-mail addresses show as `[email hidden]`; the install URL is cut by the browser after `signature=AY…`. `11-knowledge-base/01-…` is a byte-identical copy of `03-copilot-analysis/02-…`. `api-evidence.txt` contains no e-mail address or token.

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
| Only the public reply is customer-facing | **VERIFIED** by Jira API in this run | API `…/comment?internal=false` lists only `10079`. The portal screenshot (`05-…/02-portal-view-shows-only-public-reply.png`) was taken with the **agent** account, so it is supporting material, not a customer-view check. |
| A customer-only account sees the public reply and not the internal note | **Not repeated in this run**; historical evidence | Verified on 2026-12-10 (IT-21, customer-only account) and 2026-12-14 (IS-1, new site, customer account). |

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

This was a separate run on 2026-12-16 at `one-atlas-igij.atlassian.net`, production 6.9.0, not the judge-site run or the MCP flow. The local evidence index is `docs/screenshots/rovo-mcp-2026-12-16-local/INDEX.md`; it and its screenshots are ignored by Git and are not included in the public repository. Some screenshots are cropped and do not independently show the complete action results; the index records the original observations.

| Step | Status | Evidence |
|---|---|---|
| Analysis and draft, exact-text and internal-audience review, token issued before posting | **TESTED** | Local index: ITS-6267, captures 12–15; recorded comments API count was zero before posting. |
| Approved internal note published | **TESTED / VERIFIED** | Local index records comment `84938` with a Rovo approver line. A later read-only JSM API check returned one comment, `84938`, `public: false`, authored by SupportPilot AI and containing a Rovo approval marker. This is not a public customer reply. |
| Replay of the same token | **TESTED** | Local index records `already_posted` and one remaining comment; the later API check also found one comment. The replay response itself is not visible in the cropped capture. |
| Token presented by a different user | **NOT VERIFIED** | Only the approving agent was used. |
| Rovo enabled and available on the judge site | **NOT VERIFIED** | The successful test was on a different site; the earlier judge-site check reported no agent. |

Earlier redacted Rovo captures are catalogued in the [v9 evidence matrix](../publication-readiness-v9/evidence-matrix.md); they are a separate historical test-site sequence. The valid ITS-6267 result does not establish that every Rovo security scenario or another site's configuration works. The local index also records a misleading `already_posted` result for ITS-6265, an invalid test request lacking a JSM request type.

### G — Knowledge and grounding

| Source | Status | Evidence |
|---|---|---|
| Real resolved request (IT-13) cited | **VERIFIED** | `11-knowledge-base/01-real-resolved-request-IT-13-cited.png` |
| Real JSM knowledge-base articles | **BLOCKED** | The site's knowledge base holds only the default pages of the JSM template ("Template - How-to guide", "IT Service Project"). A query for "vpn" or "password" returns 0 articles. No real article could be tested. |
| No matching source (IT-30, password-reminder question) | **VERIFIED** | The panel says no article or past request covers it, cites nothing, and drafts only a follow-up promise. `11-knowledge-base/02-no-matching-source-honest-draft.png` |
| Built-in sample articles, labelled as samples | **NOT VERIFIED in this run**; historical evidence | Not triggered on IT-30, as designed (see section 4.1). Used and labelled as samples on IT-22 (closing checklist, item 8). |

### 4.1 Why IT-30 showed no sample articles

Code (`forge/src/sources.ts`, `retrieveSources`): the knowledge-base search and the resolved-request search run first; the sample articles are returned **only if both return nothing** (`real.length > 0 ? real : SAMPLE_SOURCES`), or when there is no user context (Rovo). The panel shows the sample notice only when the result's grounding is "sample".

Production log for the IT-30 analysis (`forge logs -e production`, 2026-12-16T20:05:31Z):

- Resolved-request query: `project = "IT" AND statusCategory in (Done) AND key != "IT-30" AND (text ~ "e2e" OR text ~ "thanks" OR text ~ "grounding" OR text ~ "change")`
- Result: `Sources: 2 KB, 2 past requests.`

Checked by API: the 2 KB results are the JSM template pages "Template - How-to guide" and "IT Service Project"; the 2 resolved requests are IT-13 (VPN) and IT-9 (Outlook password). So real sources existed, the samples were correctly skipped, and the model cited none because none answered the question. The behaviour follows the code; the README wording did not.

Side observation: the search terms come from words in the request ("e2e" from the test title, "thanks", "change"). Common words can match unrelated resolved requests. This only affects which sources the model sees; nothing is cited unless the model and the validation accept it.

## 5. Automated tests

`npm test` in `forge/` at 20:06:51 UTC: **8 files, 183 tests passed**. These test logic and components; they are not end-to-end evidence.

## 6. Findings

| # | Finding | Severity | Action |
|---|---|---|---|
| F1 | Two documents had the unsigned install link, which answers "Invalid link". | High for a judge who clicks it | Fixed on this branch. |
| F2 | On IT-30 no sample articles appeared. Cause found (section 4.1): the code uses samples only when both searches return nothing; here they returned 2 template pages and 2 unrelated resolved requests, which the model did not cite. The README line "When the site has no matching article or resolved request, the draft uses built-in sample articles" was inaccurate. Remaining nit: the panel footer still says "Sources come from this site's knowledge base and resolved requests" when nothing was cited. | Low | README wording and the Mermaid diagram corrected (follow-up PR). Footer text left unchanged: no code change during judging. |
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

Expected, not shown end to end in this run: a judge with a JSM site, agent access and the signed link can install the app (the link and the site picker were verified; installation itself was last completed on 2026-12-14 on a new site, with the link valid at the time). Verified in this run: the core flow on an installed app, analysis with sources, edit, internal note, public reply with correct visibility, and triage with Undo. Nothing is posted before the agent clicks. That flow was verified today on production 6.9.0 with screenshots and Jira API checks.

Not proven in the judge-site run: a brand-new installation (blocked: every available site already has the app), real knowledge-base articles (only template pages on the site), Rovo availability there, and a non-agent user (the platform hides the panel). MCP was tested separately on that site and verified by API, but its screenshots are missing. Rovo analysis, approval, internal publication and same-token replay were tested separately on `one-atlas-igij`; cross-user token rejection remains untested.

This report does not close the project. The decision rests with the coordinator's review and the project owner.
