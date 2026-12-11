# Guided customer and agent onboarding: audit and proposal

Status: proposal for review. No code was changed. Audited at branch
`docs/readme-end-to-end-evaluation` (commit `d70fabb`), app version 6.5.0.

> **Historical note (added 2026-12-10):** This document was written against
> commit `d70fabb` / version 6.5.0. The security gap described in §1.2 was
> **resolved in PR #26** (development 10.2.0, production 6.6.0). The table in
> §1.2 describes a state that no longer exists. §7 "Shortcut for judges" was
> **rejected** in favour of the judge-only-site approach documented in the
> README. See [`review.md`](review.md) for the full decision record.

Ground rule for everything below: **Atlassian identity and Jira Service
Management (JSM) permissions are the only source of truth.** SupportPilot never
creates accounts, never stores a role, and never grants or simulates access.
The onboarding only *reads* what Atlassian already decided and *points* people
to the native Atlassian screens where an admin or agent changes it.

Claims marked **(verify)** are Atlassian platform behaviour I could not confirm
from this repository; they must be checked against the Forge and JSM REST docs
before the PR that relies on them.

---

## 1. Capability audit

### 1.1 How the app identifies the signed-in user

| Path | Where | Identity source |
|---|---|---|
| Issue panel resolver | `forge/src/resolver.ts:26` `accountIdOf(context)` | `context.accountId` set by Forge for the user viewing the panel. Never read from `payload`. |
| `postReply` resolver | `forge/src/resolver.ts:35` | Same `context.accountId`, used only to write the "Approved by" mention. |
| Rovo actions | `forge/src/actions.ts:26` `principalAccountId(context)` | `context.principal.accountId` (the Rovo user). |
| Reads | `forge/src/jira.ts:43` `readAs()` | `api.asUser()`; falls back to `api.asApp()` only when no user context exists (Rovo path). |
| Writes | `forge/src/jira.ts:57` `writeAs()` | Always `api.asApp()`, so comments are authored by the app, with the approver recorded as a mention (`postReply`, `jira.ts:231`; `buildReplyAdf`, `jira.ts:114`). |
| KB and similar-request search | `forge/src/sources.ts:163-176`, `:258-285` | `api.asUser()` so the agent only sees what they may see. |

Nothing in the app reads a role, profile or "user type" from the frontend.

### 1.2 How agent access is decided

`currentUserCanApproveReply(issueKey)` in `forge/src/jira.ts:151` calls, **as the
user** and with no app fallback:

```
GET /rest/api/3/mypermissions?issueKey=<key>&permissions=SERVICEDESK_AGENT,ADD_COMMENTS
```

and returns true only when both permissions are held. It is used in:

- `resolver.ts:71` `getMcpApproval` (hides a pending MCP approval from non-agents),
- `resolver.ts:86-89` `decideMcpApproval` (error "Only a Jira Service Management
  agent with comment permission can approve this reply."),
- `actions.ts:124` `requestReplyApproval` and `actions.ts:196` `publishMcpApprovedReply`.

**Gap found (security, fix before any onboarding work) — RESOLVED in PR #26
(production 6.6.0):** the check was *not* applied on these paths, which all
write with `asApp()`. This has been fixed; the table below is kept for
historical reference only:

| Path | File | What a non-agent who can open the issue panel could do |
|---|---|---|
| `postReply` resolver | `resolver.ts:30-46` | Post a **public** reply or internal note as the app. |
| `applyTriage` resolver | `resolver.ts:51-58` | Change priority and add a label. |
| `undoTriage` resolver | `resolver.ts:60-63` | Change priority and remove a `supportpilot-*` label. |
| Rovo `postApprovedReply` | `actions.ts:274-370` | Post after the two-step token (`verifyToken`, `actions.ts:322`), which proves the same user approved the same text, not that the user is an agent. |

Today the panel is reached mostly by agents, but a Jira user with Browse
Projects on the service project (for example a licensed Jira user who is not a
JSM agent) can render a `jira:issuePanel` **(verify which non-agent users JSM
lets open the issue view)**. Because the write is `asApp()`, Jira's own
permission check is bypassed. An onboarding that tells non-agents "you are not
an agent" while the post button still works server-side would be misleading,
so this is PR 1 in the plan.

**This gap was fixed in PR #26. The above paragraph describes a resolved state.**

### 1.3 Customer-facing behaviour (native JSM)

- Customers use the **native JSM portal** (`/servicedesk/customer/portal/...`).
  SupportPilot has **no portal module**; nothing of the app runs for customers.
- Replies are written through `POST /rest/servicedeskapi/request/{key}/comment`
  with an explicit `public` boolean (`jira.ts:231-282`). The response's `public`
  field is read back and a mismatch raises `OutcomeUnknownError`
  (`jira.ts:277-281`), so an internal note cannot silently become public.
- Duplicate protection reads `GET /rest/servicedeskapi/request/{key}/comment`
  (`hasCommentWithText`, `jira.ts:194`) and treats a public reply and an
  internal note with the same text as different posts.
- Confirmed in today's end-to-end test: a customer-only account sees public
  replies ending "Approved by @agent"; internal notes are not shown. Replies
  posted before 6.5 show a raw account ID instead of the name.
- Customer invitation, open sign-up and portal access are **native JSM
  features** (service space → Customers → Add customers; customer permission
  settings). The app does not call any customer-management endpoint.

### 1.4 Forge modules, scopes and APIs (`forge/manifest.yml`)

- Modules: `llm` (Claude via Forge LLM), `jira:issuePanel`
  (`supportpilot-copilot-panel`, UI Kit, `resolver`), `rovo:agent`,
  `rovo:mcp` (3 tools), 4 `action`s, 5 `function`s.
- Scopes: `read:jira-work`, `write:servicedesk-request`, `write:issue:jira`,
  `read:comment:jira`, `read:comment.property:jira`, `read:group:jira`,
  `read:project:jira`, `read:project-role:jira`, `read:user:jira`,
  `read:avatar:jira`, `read:servicedesk-request`,
  `read:knowledgebase:jira-service-management`, `storage:app`.
- Storage: `@forge/kvs` for single-use Rovo tokens (`actions.ts:49-67`) and
  15-minute MCP approvals (`mcp-approval.ts`, TTL `MCP_APPROVAL_TTL_MS`).
- No egress, no external fetch, no customer-management scope, no admin scope.

### 1.5 Existing onboarding, profile or role UI

None. `forge/src/frontend/index.tsx` has a single `App` (`:101`) for one
request: analysis, MCP approval card, draft editor, visibility choice, triage
with undo. The only role-related UI is implicit: the MCP card is hidden when
`getMcpApproval` returns `unavailable`. There is no welcome screen, checklist,
role chooser, settings page or global page. Evaluation guidance lives only in
`README.md` ("How to test", "End-to-end: customer and support agent").

### 1.6 What Forge can do vs what needs Atlassian admin or native config

| Need | Forge app can | Needs admin / native Atlassian |
|---|---|---|
| Know who is signed in | Yes, `context.accountId` | — |
| Know if the user is an agent on a project/request | Yes, `mypermissions` as user | — |
| Give someone an agent licence | **No** | Org/site admin in admin.atlassian.com (product access to JSM) |
| Add someone to the service project team | **Not possible** with the current manifest (only `read:project-role:jira` is present; no write-role scope). Must not be added. | Project admin: service space → People |
| Invite a customer | Possible via `servicedeskapi` customer endpoints with extra scopes **(verify scope)**, **not recommended** | Agent/admin: service space → Customers → Add customers (sends Atlassian invitation email) |
| Open customer sign-up | No | Admin: customer permissions / help centre access settings |
| Find a request's portal URL | Yes, `GET /rest/servicedeskapi/request/{key}` → `_links.web` **(verify field)** | — |
| Find portal ID / service desk for a project | Yes, `GET /rest/servicedeskapi/servicedesk` (as user) | — |
| See which steps of a demo really happened | Yes, from request comments (`public`, author, created) read as the agent | — |
| Sign a person in as another person / switch browser profile | No, and must not | The person, with a second browser profile |

---

## 2. Recommended architecture

**"Read, explain, link" — no identity of our own.**

```
 Atlassian account (context.accountId)  ──►  server-side checks (asUser)
                                                 │  mypermissions, servicedesk, request, comments
                                                 ▼
                                     derived, non-persisted status object
                                                 │
                     ┌───────────────────────────┼──────────────────────────┐
                     ▼                           ▼                          ▼
            Agent path (checklist)     Not-an-agent path            Customer: native portal
            in issue panel + page      (explain, who to ask)        (links only, no app UI)
```

Principles:

1. **One new resolver, read-only:** `getOnboardingStatus` returns a status
   computed on the server from `context.accountId` and `asUser()` calls. It
   takes **no role input**; the payload may only carry an issue key or project
   key, which is re-checked by the same permission call.
2. **Derived checklist, not stored state.** Every "done" tick is recomputed from
   Jira data (comments, reporter, permissions). Nothing marks a step done
   because the browser said so. The only optional storage is a per-account
   "dismiss the guide" flag in `kvs` keyed by `context.accountId`, which grants
   nothing.
3. **All writes keep the existing gate.** The guide adds no write paths. Every
   existing write path gets the server-side agent check (PR 1).
4. **Customer side stays native.** The app does not add portal modules in this
   proposal. Customers sign up or are invited through JSM and use the JSM
   portal. The app only shows the agent a link to send or open.
5. **Copy makes ownership clear:** "You are signed in with your Atlassian
   account. SupportPilot has no accounts of its own; access comes from Jira
   Service Management."

---

## 3. Flows

### 3.1 Agent flow

1. Agent opens **Apps → SupportPilot: Get started** (new global page) or the
   **Evaluation guide** section in the issue panel.
2. Server runs `getOnboardingStatus`:
   - `context.accountId` present? If not: "Jira could not identify you. Sign in
     to your Atlassian account and reload." Stop.
   - `GET /rest/servicedeskapi/servicedesk` as user → service spaces the user
     can see **(verify that customers also see their desks here; if so it
     cannot be used as an agent signal)**.
   - For each candidate project (or the panel's issue):
     `mypermissions?projectKey=...&permissions=SERVICEDESK_AGENT,ADD_COMMENTS,BROWSE_PROJECTS`.
3. Result states:
   - **Agent with comment permission** → setup checklist (below).
   - **Signed in, not an agent on any service space** → explanation screen:
     "Your Atlassian account doesn't have Jira Service Management agent access
     on this site. A site admin grants agent access in Atlassian Administration
     (product access for Jira Service Management), and a project admin adds you
     to the service space team (People)." Show no draft, no post button.
   - **Agent but no comment permission** on a project → "Ask a project admin
     to grant Add comments in this space's permission scheme."
4. Setup checklist (each item computed server-side; links are native screens):
   - [x] Signed in as an Atlassian account (name rendered by Jira).
   - [x] Agent access on *Space X* (from `SERVICEDESK_AGENT`).
   - [ ] A customer account exists that is not you — guidance: "Add a customer
     from **Customers → Add customers** in your service space. They receive an
     Atlassian invitation and create their own password." Link opens the native
     customers screen **(verify URL pattern)**.
   - [ ] A request raised by someone other than you — detected from
     `reporter.accountId !== context.accountId` on the selected request.
   - [ ] Request analysed in SupportPilot — session-only, shown in the panel.
   - [ ] Public reply approved by you — a comment with `public: true` and the
     `Approved by [~accountid:<you>]` marker (same pattern as `replyText`,
     `jira.ts:182`).
   - [ ] Optional internal note — `public: false` with the marker.
   - [ ] Customer followed up — a later public comment whose author is the
     reporter.
5. "Invite a customer safely" card: explains that inviting is a native JSM
   action done by the agent, links to it, and warns: use a **different email**
   from your agent account and a **separate browser profile**, because one
   browser keeps one Atlassian sign-in per site.

### 3.2 Customer flow

The customer never uses SupportPilot UI.

1. Customer receives the native JSM invitation email (or uses open sign-up if
   the admin enabled it) and sets their own Atlassian password.
2. In their own browser profile, they open the portal link the agent gave them
   and raise a request, or open the existing request link.
3. They read approved public replies; internal notes are never shown (native
   JSM behaviour, plus the `public` read-back in `postReply`).
4. They reply in the portal; the agent sees it in the next analysis.

The agent-side guide states what the customer will see and do, but never shows
the customer view itself, and never claims a step happened unless it is read
back from Jira.

---

## 4. UI proposal

### 4.1 Entry points

| Entry point | Module | Who sees it | Purpose |
|---|---|---|---|
| **SupportPilot: Get started** | `jira:globalPage` (new) | Any signed-in Jira user who can open apps | Role detection, explanation, checklist across service spaces |
| **Evaluation guide** section | existing `jira:issuePanel` | Users who open the request in Jira | Per-request checklist, deep links for both roles |
| Not-an-agent state | existing `jira:issuePanel` | Non-agents who open the panel | Replaces analysis and post buttons with the explanation |
| (Deferred) portal notice | `jiraServiceManagement:portalRequestDetail` or similar **(verify module name)** | Customers | Not proposed now: adds app code on the customer side for little value |

### 4.2 Screens

**A. Get started (global page)**

```
SupportPilot AI — Get started
You're signed in with your Atlassian account: @Name
SupportPilot has no accounts of its own. What you can do here comes from
your Jira Service Management access on this site.

Your access
  ✓ Agent on: IT Support (IT), Customer Help (CH)
  ✗ Not an agent on: HR (HR) — ask a project admin

Try the full support loop      [Choose a service space ▾]
  1 ✓ You're an agent with comment permission
  2 ○ Add a customer (opens Customers in Jira) ↗
  3 ○ The customer raises a request in the portal (copy portal link)
  4 ○ Open the request and analyse it with SupportPilot
  5 ○ Approve a public reply
  6 ○ The customer reads it and replies
```

**B. Not an agent**

```
You're signed in as @Name, but this Atlassian account isn't a Jira Service
Management agent on this space, so SupportPilot can't draft or post here.
• Agent access is granted by a site admin in Atlassian Administration.
• Being added to this space's team is done by a project admin (People).
If you're a customer, use the help centre instead: [Open help centre ↗]
```

**C. Evaluation guide in the issue panel (collapsed by default)**

```
Evaluation guide for IT-17                         [Hide]
Customer view: open this link in the customer's browser profile
  https://<site>/servicedesk/customer/portal/1/IT-17      [Copy]
Agent view: you are here.
  ✓ Raised by another account (customer)
  ✓ Analysed
  ○ Public reply approved by you
  ○ Customer replied after your reply
Ticks come from this request's comments in Jira, not from this panel.
```

The panel offers a **Copy** button rather than an "Open" link for the customer
URL: Forge can't choose a browser profile, and opening it in the agent's own
browser would show the agent's view of the portal, which is not what a
customer sees.

---

## 5. Required Forge modules, APIs and scope changes

| Change | Detail | Consent impact |
|---|---|---|
| New module `jira:globalPage` | UI Kit page + `resolver` | New module, no new scope **(verify whether it forces a major version)** |
| New resolver `getOnboardingStatus` | Server-side only, `asUser()` | none |
| `GET /rest/api/3/mypermissions?projectKey=` | already used with `issueKey` | covered |
| `GET /rest/servicedeskapi/servicedesk` | list spaces and portal IDs | likely covered by `read:servicedesk-request` **(verify)** |
| `GET /rest/servicedeskapi/request/{key}` | `_links.web`, reporter | covered by `read:servicedesk-request` **(verify)** |
| `GET /rest/servicedeskapi/request/{key}/comment` | `public`, author, created | already used |
| Customer-management endpoints | **not used** | none |
| Project-role write endpoints | **not used** | none |
| Optional `kvs` dismiss flag | keyed by `context.accountId` | `storage:app` already present |

No new scope is expected. If verification shows one is needed, it is a major
version with admin re-consent, and that PR should be isolated.

---

## 6. Security and privacy

1. **No client-supplied role.** Payloads carry only an issue or project key;
   every permission is recomputed from `context.accountId` with `asUser()`.
   The frontend never sends "I am an agent".
2. **Agent checks on every write** (PR 1): `postReply`, `applyTriage`,
   `undoTriage` and Rovo `postApprovedReply` must call
   `currentUserCanApproveReply` before an `asApp()` write. Tests: a non-agent
   context gets an error and `requestJira` for the write is never called.
3. **Customer and agent access stay separate.** The app adds nothing to the
   portal; customers never reach a resolver. The guide never adds anyone to a
   role or licence.
4. **Human approval before public replies stays** exactly as today; the guide
   adds no posting path and no "auto-run demo".
5. **No private data to customers.** The guide is shown only in Jira (agent
   side). The customer link is a plain portal URL. Internal notes stay
   internal; the `public` read-back stays.
6. **No simulation.** A step is ticked only when the Jira data shows it. The
   guide never shows a mock portal or fake customer messages.
7. **Privacy of the status payload.** Return display-safe facts only (booleans,
   project names, request key, portal URL). Do not return other users'
   account IDs or emails to the frontend; compare reporter and author IDs on
   the server.
8. **Errors fail closed.** If `mypermissions` fails, show "couldn't verify your
   access" and hide actions, never fall back to `asApp()` (same rule as
   `currentUserCanApproveReply`).

---

## 7. Guided two-role demo on one request (Phase 3)

| Question | Evaluation |
|---|---|
| Separate browser profiles | Required. One browser holds one Atlassian sign-in per site. The guide says so and gives a Copy button for the customer link. Forge cannot open a different profile. |
| Deep link to the portal request | Feasible from `_links.web` of `GET /rest/servicedeskapi/request/{key}` read as the agent **(verify)**; fallback `/servicedesk/customer/portal/{portalId}/{issueKey}` using the portal ID from `servicedesk`. |
| Deep link to the agent request | `/browse/{issueKey}` on the site; the panel already has the issue in context. |
| Checklist of completed steps | Feasible and honest when derived from comments (`public`, author, created) and reporter, recomputed on each open. |
| Separate hosted demo environment | **Not needed.** The existing test site already has real JSM; a judge either uses that site (pre-provisioned agent account plus their own second email as customer) or installs the app on their own site. A separately hosted "demo" outside Atlassian would have to simulate JSM, which the requirements forbid. |
| Shortcut for judges | ~~Pre-create on the test site one sample request raised by a dedicated customer account the organiser controls, so a judge can do the agent side alone and still see a real customer request.~~ **REJECTED** — the chosen approach is judge-only-site: judges install on their own Jira site and the README does not require access to the developer's site. See [`review.md`](review.md) §1. |

---

## 8. Implementation plan (small, testable PRs)

1. **Server-side agent gate on all write paths.** Add
   `currentUserCanApproveReply` to `postReply`, `applyTriage`, `undoTriage`
   (`resolver.ts`) and Rovo `postApprovedReply` (`actions.ts`), with the same
   error text. Tests in `resolver.test.ts` / `actions.test.ts`: non-agent
   → error, no write call; agent → unchanged behaviour. *No manifest change.*
2. **Not-an-agent panel state.** `analyse` (or a new `getAccess` resolver)
   returns `{ access: "agent" | "no-agent" | "unknown" }` computed server-side;
   the panel shows screen B instead of draft and buttons. Tests: each state
   renders the right copy; buttons absent for non-agent.
3. **`getOnboardingStatus` resolver (per request).** Returns derived checklist
   for the panel's issue: raised by another account, public reply approved by
   current user, internal note, customer follow-up, portal URL. Unit tests
   with fixture comment lists; no account IDs in the returned object.
4. **Evaluation guide section in the issue panel.** Collapsed by default, Copy
   button for the portal link, ticks from PR 3. Snapshot/interaction tests.
5. **`jira:globalPage` Get started.** Lists service spaces with agent status,
   space picker, cross-request checklist, links to native Customers and People
   screens. Verify consent impact on a dev environment before merging.
6. **Optional dismiss flag** in `kvs` per `context.accountId`. Test that it
   changes only visibility.
7. **README update.** Replace the manual two-account section with "Open
   SupportPilot: Get started", keeping the separate-profile note.

PR 1 is a security fix and should ship first and on its own.

---

## 9. Build now vs needs Atlassian admin configuration

**Can be built now in the app:** PRs 1–7 above. All use existing scopes
(pending the **(verify)** items) and only read Atlassian data as the user.

**Needs an Atlassian admin or native configuration, never the app:**

- Granting JSM agent access (product access / licence) — site or org admin.
- Adding a user to a service space team — project admin (People).
- Comment permission in the permission scheme — Jira admin.
- Inviting customers — agent or admin via Customers → Add customers.
- Allowing open customer sign-up — admin, customer permission settings.
- On the judge test site: provisioning the judge's agent account and an
  optional organiser-controlled customer account with a sample request.

**Open verification items before implementation:**
which non-agent users can render `jira:issuePanel` in JSM; `_links.web` on the
request endpoint; scopes for `GET /rest/servicedeskapi/servicedesk`; whether a
new `jira:globalPage` module changes the major version; the native Customers
screen URL pattern; the portal module name if a customer-side notice is ever
reconsidered.
