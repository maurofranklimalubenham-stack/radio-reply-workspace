# SupportPilot AI v8 — controlled MCP recording procedure

**Prepared:** 5 December 2026  
**Scope:** planning and read-only inspection only. No Jira write, approval, publication, app setting, code, or version was changed for this procedure.

## Decision

There is no existing issue I can certify as isolated and clean for a new end-to-end recording. Do not reuse IT-17: it already has the MCP publication (comment 10023), older comments, and visible requester/source details. A direct read-only inspection of IT-8 found an existing internal note, so it is not clean either. The project issue list contains 17 historical test/demo requests, but the remaining issues were not individually cleared of comments and sensitive content.

The safe candidate is a **new synthetic request in `supportpilot-judge-test`**, with a test requester controlled by the owner, no real customer details, and no production data. Creating that issue is a Jira write and is outside this task; it needs separate explicit approval. Do not use IT-17's completed approval or post comment 10023 again.

A new, genuine sequence can avoid editing any existing issue or comment and can stay entirely on the test site. It cannot avoid creating one new Jira comment if the video must show the final publication. The final internal note is a new permanent comment with `public: false`; it is not an edit to an existing comment. It may be visible to agents and may trigger site notifications or automation. If the requirement is zero Jira writes, stop after read-only analysis and do not claim to have demonstrated a completed MCP publication.

## What the implementation does

The current Forge implementation and README establish these boundaries:

| Step | Jira effect | Other state/effect |
|---|---|---|
| Show the existing Codex MCP connection status | None | Reads local client configuration. Do not open or reveal credential storage. |
| `analyse-issue` | Read-only request/source reads | Runs analysis; request-derived results are returned to the external MCP client and may be processed by its AI provider. |
| `request-reply-approval` | **No Jira comment** | Writes the exact proposed text, issue key, audience, and requester identity to Forge KVS for 15 minutes. Expired records may remain up to 48 hours before deletion. |
| Open/refresh the Jira approval panel | Read-only | Reads pending approval state. |
| Select **Approve exact text** | No Jira comment or issue-field change | Writes a one-time approval decision and approver identity to Forge KVS. It is not the publication. |
| `publish-approved-reply` | **Creates one new Jira comment** using `POST /rest/servicedeskapi/request/{key}/comment`, with `public: false` for the internal audience | Claims/completes the approval in Forge KVS. The same approval cannot publish twice. A timeout can leave the result uncertain; inspect Jira before any retry. |
| Jira REST visibility check | Read-only `GET /rest/servicedeskapi/request/{key}/comment?...` | Raw response can contain comment bodies and other comment data; display only the new comment ID and `public: false`. |

`rovo:agent` is a separate integration. This recording procedure is for the external MCP client and the `rovo:mcp` tools, not a Rovo Agent invocation.

## Recording sequence to approve

Do not start this sequence until a new test issue and the one internal-note publication are explicitly approved.

### A. Preflight

1. Use only the `supportpilot-judge-test` Jira site and a newly created synthetic request. Record the new issue key in the shot log; do not use IT-17, IT-8, IT-13, IT-11, or another previously used demo request.
2. Have the owner select a test requester account and check that any issue-created notification goes only to an address they control. If the recipient or notification behavior is uncertain, stop before creating the issue.
3. Use generic test content with no names, email addresses, account numbers, customer details, real network identifiers, passwords, financial data, or private business information. Example summary: **“Internal MCP visibility test”**. Example description: **“Synthetic test request to check an internal support reply. It contains no customer or production information.”**
4. Verify the intended site and new issue key on screen. Keep the browser at 1920×1080/30 fps, close unrelated tabs, hide notifications, and keep the API verification output off-screen until the dedicated final shot.
5. Do not record the OAuth consent/login flow: it was not recorded previously. Show the genuine already-connected Codex MCP status only, with the caption **“Already connected through Atlassian OAuth 2.1; sign-in was not recorded.”** Do not show a token, authorization code, callback URL, secret, or credentials.

### B. Capture the genuine MCP flow

1. **Connected client:** show the actual connected SupportPilot MCP server and OAuth authentication status in Codex. Before recording, inspect the visible output and remove account IDs, local paths, endpoint identifiers, or any secret-bearing fields. Do not fabricate a consent screen.
2. **Read-only analysis:** invoke only `analyse-issue` for the new test key. Capture the real tool name and a minimal result. Keep the request and output generic; redact unnecessary body text and user/account fields. Do not invoke an approval tool yet.
3. **Proposed reply:** invoke `request-reply-approval` with a short, harmless response and the exact audience **internal**. Capture the real result showing `approval_required`, `posted: false`, and `visibility: internal`; hide the approval ID. This step stores temporary Forge KVS state but does not post to Jira.
4. **Human review:** open the same new issue in Jira and show the SupportPilot MCP approval card. The audience must visibly say **agents only (internal note)**, and the panel must say nothing has been posted. Review the exact text before clicking **Approve exact text**. Capture the click and the approved-but-not-posted state. Approval writes a one-time Forge KVS decision; it does not yet create a Jira comment.
5. **MCP publication:** return to the same Codex client and account, invoke `publish-approved-reply` exactly once using the fresh approval ID, and capture the genuine result `posted: true`, `visibility: internal` / **MCP reply published**. Hide the approval ID and any request data beyond the test key. Never retry after a timeout or uncertain result; inspect Jira first.
6. **Jira UI confirmation:** show the newly added item in the Jira activity feed marked **Internal note**. Do not show adjacent comments or reporter details.
7. **API verification:** perform a read-only Jira comment GET for the new issue. Capture only the new comment ID and the boolean `public: false`, with a visible label **“Jira API — read-only visibility check.”** Do not show the full JSON, body, timestamps, author/account IDs, request headers, cookies, or tokens. This is API evidence, not the Jira UI.

### C. Stop conditions

Stop without publishing if the MCP card shows a public/customer audience, the text is not the text reviewed, the issue key/site is wrong, the request contains real customer data, another approval is active, or the approver differs from the MCP user. If the publish result is uncertain or the panel says **Check the request before retrying** / **MCP reply is being processed**, do not invoke publish again. Verify the request and API read-only before deciding what happened.

## Evidence inventory and suitability

The existing evidence index is [01-mcp-evidence-inventory.md](01-mcp-evidence-inventory.md). Current evidence is textual in the Codex conversation history; there are no saved public-ready MCP screenshots or recordings.

| Required visual | Existing genuine evidence | Recording status / suitability |
|---|---|---|
| OAuth-connected external client | Earlier `codex mcp list` text reported the server enabled with OAuth. OAuth 2.1 is also documented in `forge/README.md`. | No saved visual. A real connected status can be captured later with a truthful “already connected; sign-in not recorded” caption. |
| Read-only issue analysis | Prior Codex text records an analysis on IT-17. | No saved MCP-client screen. IT-17 output is unsuitable for public use because it contains request/source/personal details. Capture a new analysis on the synthetic issue. |
| Reply proposal and internal audience | Prior text records the panel showing an internal proposal and “Nothing has been posted.” | No saved MCP-specific approval visual. Existing reply-choice screenshots are from the ordinary panel flow and are not substitutes. |
| Human approval | Prior Codex action history reports approval of the exact internal text on IT-17. | No saved visual. The old approval has been handled; do not recreate or reuse it. A new approved flow requires a new test approval. |
| MCP result | Prior text reports `posted: true`, `visibility: internal`, and “MCP reply published” for comment 10023. | No saved screen capture. A new result requires one new publication and therefore one new Jira internal comment. |
| API `public: false` | Prior sanitized API text confirms comment 10023 had `public: false`. | No saved screenshot. It can be referenced as historical evidence, but it is not a live capture of a new run. Capture the new issue's API check only after a separately approved publication. |

Existing candidate IT-8 contains an older internal note. The open IT-17 UI exposes the reporter email, request text, prior comments, and the handled MCP approval; none should be recorded as a clean new test. No other issue has been verified clean, so this plan does not nominate one.

## Sensitive information to hide

- OAuth access/refresh tokens, authorization codes, callback/state values, browser cookies, API tokens, `.env` content, request headers, secret-bearing logs, and approval IDs.
- Personal email addresses, names, profile avatars, account IDs, customer/requester identities, agent identities, notification banners, and other browser tabs.
- Jira site/org IDs, app installation IDs, full MCP endpoint, local file paths, and unrelated admin screens unless the shot demonstrably needs them.
- Existing issue descriptions, comment bodies, source-request titles, timestamps, unrelated comments, and any accidental public reply.
- Any test content that resembles a real customer issue or includes infrastructure details. Keep the new request fully synthetic and minimal.

## Human approval needed before recording

This procedure is not authorization to write to Jira. Before a later recording session, obtain separate explicit approval for:

1. Creating one new synthetic test request on `supportpilot-judge-test` with the chosen test reporter and notification destination.
2. Creating exactly one new internal note on that new issue through the approved MCP flow after the human review.

The read-only client-status capture, analysis, and final API GET do not create or edit Jira comments. The proposal and decision change temporary Forge KVS state. Publication is the sole step in the MCP sequence that creates the new Jira comment. No existing comment—including comment 10023—is altered or reused.

## Source references checked

- `forge/README.md:42–49, 64–72` — tool sequence, OAuth 2.1, audience, client data flow, KVS retention.
- `forge/src/actions.ts:86–150, 152–245` — proposal action never posts; publication action requires approval and returns `posted`/visibility.
- `forge/src/mcp-approval.ts:97–196, 199–237` — temporary approval storage, one-time decision and publish claim.
- `forge/src/jira.ts:190–213, 223–274` — read-only comment check and write request using `public` flag.
- `forge/src/frontend/index.tsx:220–280` — Jira MCP approval card, audience, **Approve exact text**, published and uncertain states.
- `forge/src/resolver.ts:65–92` — Jira panel reads and records the human approval decision.

