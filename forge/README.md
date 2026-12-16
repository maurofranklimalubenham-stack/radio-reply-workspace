# SupportPilot AI — Forge app

The Forge app submitted to Codegeist 2026. It adds a **SupportPilot Copilot** issue panel to Jira Service Management requests, a **SupportPilot Agent** for Rovo, and MCP tools exposed through Atlassian's Rovo MCP server. For who it's for, the installation link and the 3-step guide, see the [main README](../README.md).

## Where to find it in Jira

Open a request. In the row of buttons under the request title, open the app in one of two ways, depending on your site:

- click the **Atlassian "A" logo icon** (tooltip "SupportPilot Copilot"); or
- click **Apps** (hexagon icon, "View app actions") and choose **SupportPilot Copilot**.

The panel opens below the description and the analysis starts at once.

## What it does

1. **Reads the request** with `api.asUser()` so the agent only sees what they have permission to see. Falls back to `api.asApp()` only when there is no user context (Rovo actions). Source retrieval uses the description and reporter's comments; analysis also includes up to six recent conversation messages, including explicitly public support replies such as those posted by the app. Internal notes are excluded and approval lines are stripped from support replies.

2. **Finds grounding sources** with no setup (`src/sources.ts`), in this order, both searches running in parallel with a 4-second limit each:
   1. **Knowledge base** articles from the site's own Jira Service Management knowledge base, searched with the request's summary and key terms (`GET /rest/servicedeskapi/servicedesk/projectKey:{key}/knowledgebase/article`). Runs as the agent (`asUser()`), so only articles the agent can see are returned.
   2. Up to 3 **similar resolved requests** in the same project (`statusCategory in (Done)` and a text search via `POST /rest/api/3/search/jql`). Public comments qualify when their author and reporter account IDs are present and differ, or they have SupportPilot's approval marker. Internal notes and other comments with missing or matching IDs are excluded, but comments from other customers may be included. Runs as the agent (`asUser()`).
   3. The built-in **sample articles**, when both searches return no sources or there is no user context, and always labelled as samples.

   Key terms are validated before the JQL is built: only letters, digits and hyphens are allowed (max 30 chars each, max 6 terms), so customer text cannot inject JQL. The KB query is capped at 200 characters. A source that fails or is too slow is skipped; the next one is used.

3. **Sends the request and sources to Claude Haiku** (`claude-haiku-5-5`) through the Forge LLMs API (`@forge/llm`). All untrusted text (customer request, source titles, source bodies) is wrapped in XML data blocks and delimiter look-alikes (`<customer_request>`, `<sources>`, `<source>`) are escaped, so customer text cannot close a data block and inject instructions. The Forge LLM call is hosted by Atlassian; separately, when an external MCP client is connected, request-derived results returned by MCP may be processed by that client's AI provider.

4. **Validates the JSON** the model returns: urgency and sentiment must be allowed values, a citation must be one of the sources actually retrieved (with a title-match safety net), relevance is clamped to 0–1, the draft is capped in length.

5. **Shows** intent, urgency, sentiment, a summary, why this draft, each source with its type (Knowledge base / Past request / Sample) as a link to the article or request, and an editable draft.

6. **Apply triage** (only when clicked): sets the suggested priority by ID from editmeta (never lowers an existing higher priority) and adds a `supportpilot-<category>` label. The panel says what changed and offers **Undo**. Undo reads the current priority before restoring: if another agent changed it after triage, the priority is left as-is and the panel says so; only the label is removed. Writes always use `asApp()` so changes are authored by "SupportPilot AI".

7. **Posts only when the agent chooses**: **Post as internal note** (only agents see it) or **Approve and reply to customer**. Visibility uses Jira Service Management's dedicated request-comment API and its explicit `public` field. Publication succeeds only after the response confirms the requested visibility. The comment records the approving account ID. Writes always use `asApp()`.

The Rovo agent uses the same analysis through two actions, `analyse-issue` (GET) and `post-approved-reply` (CREATE). Posting from Rovo takes two steps, enforced in code (`src/confirm.ts`):

1. The first call to `post-approved-reply` **never posts**. It needs a `visibility` (`internal` or `public`) and returns the exact text to show the user and a confirmation token: an HMAC of the request key, the text, the visibility, the Rovo user's Atlassian account and an expiry time, signed with a secret the agent never sees. Without a signed-in user (no `principal.accountId` in the Forge context) both steps are refused.
2. After the user approves that text, the agent calls the action again with the same text, the same visibility and the token. A changed text, a changed visibility (an approved internal note cannot become a customer reply), another request, another Rovo user, an expired token (15 min) or a made-up token is refused, and nothing is posted.

What the code guarantees: posting always takes two separate calls, and the second can only post the exact text returned by the first, for the same request and the same Rovo user, within 15 minutes. The "Approved in Rovo by" line names that user. Each token posts at most once: before posting, the app claims the token in Forge storage with a write that fails if the key already exists, so of several calls with the same token, even at the same moment, only one posts. The claim has a one-hour TTL, longer than the token; Forge may retain it for up to 48 hours after expiry before deletion. On a definite 4xx failure the claim is released so the user can retry; on a 5xx, timeout or network error the outcome is unknown and the claim is kept, so a retry cannot post a duplicate. A visibility-aware duplicate check (same text and same visibility already on the request) catches two different tokens for the same reply. If the KVS write fails for a reason other than a key conflict, the action returns `approval_status_unknown` and posts nothing. Request keys must look like Jira keys. The agent cannot make up a token or change the text after the first call. If the secret is not set, posting from Rovo is disabled and the panel still works.

The Forge app also exposes `analyse-issue`, `request-reply-approval` and `publish-approved-reply` as tools through `rovo:mcp`:

1. `analyse-issue` reads and analyses the request as the connected Atlassian user.
2. `request-reply-approval` stores the exact proposed text and audience in Forge KVS for 15 minutes. It never posts a comment.
3. The JSM agent opens the request's SupportPilot panel, reviews the exact text and audience, then approves or rejects it. Only an agent with `SERVICEDESK_AGENT` and `ADD_COMMENTS` permission can decide.
4. `publish-approved-reply` accepts only the short-lived approval ID. It requires the same Atlassian account that approved the request, verifies agent/comment permission again, and can claim the approval once in KVS. It posts the immutable text and visibility with `asApp()` so the author remains **SupportPilot AI**. A definite Jira 4xx failure releases the claim; timeout, network, server or storage uncertainty keeps it locked and asks the agent to check the request rather than risk a duplicate.

Atlassian classifies connections from third-party MCP clients as a Preview feature. External MCP exposure is disabled by default. A site or organisation admin must enable the selected tools for each app installation under Atlassian Administration → Apps → Sites → Connected apps. The client connects to `https://mcp.atlassian.com/forge/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7` through Atlassian OAuth 2.1. The user needs an app-consent entry for reliable `asUser()` calls; MCP reads do not fall back to `asApp()`. The final app-authored write is allowed only after the Jira panel approval and a fresh user-permission check. The MCP endpoint and third-party clients are a separate data flow: request-derived results returned to the client may be processed under that provider's own terms.

## Safety and fallbacks

| Situation | What the panel shows |
|---|---|
| Normal | "Analysed by Atlassian-hosted AI (Claude Haiku)", sources with their type and % relevance |
| Both knowledge-base and past-request searches return no sources | Sample articles, with a notice that they are samples to check against your own policies |
| No user context (Rovo path) | Sample articles, with a notice that site sources are unavailable in this context |
| Customer text contains instructions aimed at the assistant | A **Security notice** with fixed wording (the model's own words are never shown); the text is treated as data, never as instructions. All untrusted text is kept inside data blocks and delimiter look-alikes are escaped |
| The AI service refuses the request (e.g. Atlassian's content moderation) or fails with an unrecognised error | **Needs manual review** (fail closed), neutral holding reply, no automated analysis of the content |
| AI times out, is temporarily unavailable, or returns invalid/incomplete/overlong output | Automatic fallback to deterministic rules in `src/ai.ts`, labelled "rules-based fallback", citations with % keyword overlap |

In every case nothing is posted without the agent's approval.

## Honest scope

- Knowledge base search is per service desk: the endpoint is `servicedesk/projectKey:{key}/knowledgebase/article`. Article text is the excerpt the API returns, not the full Confluence page.
- Past requests use public comments whose author and reporter account IDs are present and differ, or comments with SupportPilot's approval marker. Comments from other customers, bots or app accounts may be included; internal notes and other comments with missing or matching IDs are excluded.
- If both searches return no sources, or there is no user context, the bundled sample articles in `src/ai.ts` are used and labelled as samples. Sources returned but judged irrelevant do not trigger this fallback.
- Reads use `asUser()` (agent's own permissions); writes use `asApp()` (SupportPilot AI authorship). The `asUser()` fallback to `asApp()` is only for the Rovo path where there is no user context; HTTP 401/403 from `asUser()` propagates as an error.
- The in-app Forge LLM call is hosted by Atlassian. If a third-party MCP client is connected, request-derived analysis and proposed replies are returned to that client and may be processed under the provider's separate terms.
- MCP approvals temporarily store the proposed reply, request key, visibility, requester/approver account IDs and decision/publication status in Forge KVS for 15 minutes; Forge may retain expired records for up to 48 hours before deletion. Rovo's used-token record contains the token signature, request key and time for one hour, with the same Forge deletion retention window.
- Forge LLMs usage is billed to the developer, not to the site that installs the app.

## Scopes

| Scope | Why |
|---|---|
| `read:jira-work` | Read issues, comments, editmeta (classic scope covers all Jira reads) |
| `read:comment:jira` | Read Jira comments for analysis and duplicate checks |
| `read:comment.property:jira` | Read legacy `sd.public.comment` properties on existing comments |
| `read:group:jira`, `read:project:jira`, `read:project-role:jira`, `read:user:jira`, `read:avatar:jira` | Required by the Jira OpenAPI spec for `POST .../comment` with granular write scopes |
| `write:servicedesk-request` | Post JSM request comments with explicit public/internal visibility |
| `write:issue:jira` | Edit priority and labels (triage write-back) — does **not** grant "delete issues" |
| `read:servicedesk-request` | Read JSM service desk metadata |
| `read:knowledgebase:jira-service-management` | Search the site's knowledge base articles with `asUser()` |
| `storage:app` | Atomic Rovo token claims and short-lived MCP reply approval state |

`write:jira-work` is **not** used. The granular write scopes above replace it, so the consent screen no longer says "delete issues".

## Files

| File | Purpose |
|---|---|
| `manifest.yml` | `llm` module (Claude), issue panel (UI Kit, `render: native`), resolver, Rovo agent, MCP server, actions, scopes and Rovo discovery metadata |
| `src/analysis.ts` | Single analysis entry point: prompt, Forge LLMs call, validation, moderation handling, fallback |
| `src/sources.ts` | Finds the sources: knowledge base (`asUser()`), similar resolved requests (`asUser()`), sample articles |
| `src/ai.ts` | Deterministic fallback rules and the sample knowledge-base articles |
| `src/frontend/index.tsx` | The panel UI, built with UI Kit (`@forge/react`) |
| `src/resolver.ts` | Resolver functions called by the panel: analysis, posting, triage and MCP approval review |
| `src/actions.ts` | Rovo and MCP action handlers: analysis, signed Rovo posting, and the panel-approved MCP publication flow |
| `src/mcp-approval.ts` | Short-lived MCP approval record, one-time decision and publish claim |
| `src/mcp-approval-view.ts` | Type definitions and response parser for the MCP approval state read by the panel |
| `src/confirm.ts` | Signed confirmation token for Rovo posting: issue and verify |
| `src/jira.ts` | Jira REST calls: read the request (`asUser()`), post the approved comment (`asApp()`), apply and undo triage (`asApp()`) |
| `src/util.ts` | Shared helpers: `withTimeout`, `customerFirstName`, `escapeDelimiters` |
| `src/*.test.ts` | Vitest suite, run in CI (`npm test`); the [E2E report](../docs/e2e-final-2026-12-16/FINAL-E2E-REPORT.md#5-automated-tests) records 183 passing tests on 2026-12-16 |

## Develop and deploy

```bash
cd forge
npm install
# Set each signing secret before deploying its matching environment.
# Forge prompts securely for each value; do not pass secrets as arguments.
forge variables set --encrypt SUPPORTPILOT_CONFIRM_SECRET
forge deploy
forge install          # first install on a new site
forge install --upgrade --confirm-scopes  # subsequent deploys on an existing install

forge variables set --encrypt -e production SUPPORTPILOT_CONFIRM_SECRET
forge deploy -e production
forge install --upgrade -e production --confirm-scopes
```

Rovo posting needs a signing secret in each environment (once; at least 16 characters, keep it private). The commands above prompt for it without exposing it in shell history or process arguments.

Test every change in development before deploying to production.

After any change to `permissions.scopes`, run `forge install --upgrade` in each environment and consent once in the panel before testing. If the panel keeps asking for consent after that, check, in this order: that the scope is listed in `manifest.yml`, that `forge install --upgrade` completed for that environment, and which call raises `NeedsAuthenticationError` in `forge logs -e production` for production or `forge logs -e <environment>` for another environment. Change code only once those checks point to it: a repeated prompt can be stale installation state or a genuinely missing scope, and the symptom is the same.
