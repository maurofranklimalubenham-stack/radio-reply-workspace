# Deployed app verification — internal-note privacy

Status: **Source fix PASS (code, tests, build). Deployed version PASS (2026-12-07 rev. 2, read-only Forge listings). Functional test PASS (2026-12-07 rev. 3, see §6). Re-test on production v6.4.0 PASS (2026-12-09, see §7).** Not deployed, nothing committed for this check.

Why it matters: the v10 video says "An internal note is visible to agents" and "Nothing is posted until an agent chooses an action". The judging report cites comment `10020` on test request IT-17, an intended internal note that Jira showed as public.

## 1. The commits (read from the diffs, not the messages)

| Commit | Date (UTC) | What the diff actually does |
|---|---|---|
| `361c4e4` "fix: set sd.public.comment via property endpoint after POST" | 2026-12-04 20:20 | **The message does not match the code.** The message describes a follow-up PUT to the comment-property endpoint. The diff contains no property PUT. It switches posting from `POST /rest/api/3/issue/{key}/comment` with an `sd.public.comment` property to **`POST /rest/servicedeskapi/request/{key}/comment` with a body of `{ body, public: <true/false> }`**, then reads the response and checks its `public` field. Duplicate detection also moves to `GET /rest/servicedeskapi/request/{key}/comment`. |
| `21109a5` "test: verify JSM comment visibility contract" | 2026-12-04 20:26 | Tests for the new contract; `forge/README.md` updated to describe the dedicated endpoint; **`manifest.yml` scopes changed**: adds `write:servicedesk-request`, removes `write:comment:jira` and `write:comment.property:jira`. |
| `17eec59` merge of PR #11 into `main` | 2026-12-04 20:30 | Merges the two commits above. It is the current `HEAD` of `main`. |

## 2. The current implementation (`forge/src/jira.ts:226-276`)

- One write path: `postReply()`. All three callers use it: the panel (`forge/src/resolver.ts:41`), the Rovo action (`forge/src/actions.ts:349`) and the MCP approval (`forge/src/actions.ts:232`). No other code posts comments.
- Endpoint: `POST /rest/servicedeskapi/request/{issueKey}/comment`, the Jira Service Management request-comment API, whose `public` field decides whether customers see the comment.
- Payload: `{ "body": "<text>\n\nApproved by [<accountId>]", "public": false }` for an internal note, `true` for a customer reply. The default visibility is `internal`.
- After posting, the response must include an `id` and a boolean `public` equal to what was requested. Otherwise the agent gets an "outcome unknown" error telling them not to retry and to inspect the request.
- **Remaining risk (also raised in the judging report):** if Jira were to create the comment with the wrong visibility, the check reports it but does not undo it. The comment would already exist. There is no compensating delete or hide. With the dedicated endpoint this should not happen, but only a live test can show it.
- Frontend: the panel says "Review and edit the draft. Nothing is posted until you choose: an internal note only agents see, or a reply to the customer." and offers **Approve and reply to customer** and **Post as internal note** (seen in the e2e captures used in v10).

## 3. Local checks run on 2026-12-07 (on `main` at `17eec59`, working tree unchanged in `forge/`)

| Check | Result |
|---|---|
| `npx vitest run` (forge) | 4 files, **110/110 tests passed** |
| `npm run build` (`tsc --noEmit`) | **exit 0** |
| `npm run lint` (`eslint src`) | **0 errors**, 1 warning (`react-refresh/only-export-components`, pre-existing) |

These tests mock the Jira API. They prove the code sends `public: false` and rejects a mismatched response. They do not prove how the live Jira site behaves.

## 4. What is deployed — verified on 2026-12-07 (rev. 2)

Run with the owner's approval ("Yes, run them"), read-only:

- `forge deploy list --json` and `forge install list --json` with Forge CLI 14.2.0.
- The project's own `forge/` folder could not be used for this. CLI 14.2.0 rejects the manifest's `rovo` key ("app should NOT have additional property 'rovo'"). CLI 15/16 need Node ≥ 24.22.1, and this machine has 24.20.0.
- The listings were therefore run from a scratch folder holding a minimal manifest with the same app ID (`ari:cloud:ecosystem::app/1cbc8ec6-…`). The project manifest was not changed.
- Raw output stayed in the session scratchpad. Site names are not reproduced here.

| Evidence | Value |
|---|---|
| Latest production deployment | **2026-12-04 21:20:23 UTC**, major version **6**, status Success |
| Previous production deployment | 2026-12-02 21:32 UTC, major version 5 |
| Deployments after 2026-12-04 21:20:24 UTC (any environment) | none |
| Fix merged on `main` (`17eec59`) | 2026-12-04 20:30:53 UTC, i.e. 50 minutes **before** the production deploy |
| `forge/` source tree at the agent checkpoints of 2026-12-04 20:41 UTC (`6120d97`) and 22:12 UTC (`b163751`), which bracket the deploy | tree `103fdf21…`, **identical** to `17eec59:forge` (also identical at the 2026-12-05 and 2026-12-07 checkpoints and at `HEAD`) |
| Major version 5 → 6 | consistent with the scope change in `21109a5` (a scope change creates a new major version) |
| Production installations | 2, both **version 6 (Latest), Up-to-date**, so the new scope was accepted |
| The judge test site used for the captures | one of the two production installations, on version 6 |
| Development environment | one installation on 6 ("Outdated app" against development 9), one on 9. Not used by judges; not relevant to the video. |

Conclusion: production has run major version 6 since 2026-12-04 21:20 UTC. It was deployed after the fix was merged, while the `forge/` source was identical to the fix commit. The Forge listing has no build tag (`buildTag: N/A`), so the commit is inferred from those bracketing source snapshots, not stamped by Forge. That inference is strong but not cryptographic.

### Earlier state of this section (before rev. 2, kept for history)

- CI (`.github/workflows/ci.yml`) only type-checks and tests. **It does not deploy**, so a merged commit says nothing about production.
- No local record shows a `forge deploy` or `forge install --upgrade` after 2026-12-04 20:30 UTC. `docs/publication-readiness-v9/README.md:41` says the app "is already deployed to production", but it does not give a version or a date.
- Because `21109a5` changed the scopes, a deploy alone is not enough: each installation must be **upgraded and the new scope accepted** (`forge/README.md:117,121,128`).
- The most recent internal-note captures in the repository (`public/materials/video-live/review/e2e-2026-12-04/08_internal-note-posted.png`, 20:01 UTC) were taken **before** the fix was committed (20:20 UTC). No capture shows post-fix behaviour.
- The Forge CLI 14.2.0 is installed locally. Its read-only commands `forge deploy list` and `forge install list` were **not run**: they query your Atlassian account, and this work was not authorized to call Atlassian services.

## 5. What you need to do (in this order)

Steps 1–2 are done (§4): production is on version 6, deployed after the fix. Step 3's internal-note part is done (§6). Its public-reply part was not run, because this round forbade public comments.

1. ~~**Read the deployed version**~~ (done) (read-only), from the `forge/` folder:
   ```powershell
   forge deploy list -e production
   ```
   ```powershell
   forge install list
   ```
   The newest production deployment must be **after 2026-12-04 20:30 UTC**, built from `17eec59` or later. The installation on the test site must be on the latest version, not showing that an upgrade is available.
2. **If it is older**, deploy and upgrade. This is a production change, so it needs your explicit go-ahead:
   ```powershell
   forge deploy -e production
   ```
   ```powershell
   forge install --upgrade -e production --confirm-scopes
   ```
   Then open the panel once on the test site and accept the new permission.
3. **Functional test, on the test site only, using a synthetic request** (never a real customer ticket):
   - In the SupportPilot panel, choose **Post as internal note**.
   - In Jira, the comment should appear with the internal-note styling ("Internal note" / visible to agents only).
   - Open the same request in the customer portal (as the test customer, or in a private window signed in as that customer). The note must **not** appear.
   - Then choose **Approve and reply to customer** on another synthetic request. That reply must appear in the portal.
   - Optional API evidence (read-only, from a signed-in browser on the test site): `/rest/servicedeskapi/request/<KEY>/comment` lists each comment with `"public": false` or `true`.
   - Keep screenshots with names, emails and account IDs redacted, and add them beside this file.
4. Update this file with the deployment date, the version and the test result. Only then can the internal-note statements in the video be called verified.

If the internal note shows up in the portal, stop: do not publish the video as it is, and do not use the internal-note button until the cause is found.

## 6. Functional test result (rev. 3, 2026-12-07 15:52 UTC)

Run in the browser pane after you signed in as an agent. Full record: `evidence-2026-12-07/README.md`.

| Check | Result |
|---|---|
| Path | **Post as internal note** clicked in the SupportPilot panel on synthetic request IT-16 (draft replaced with a marked test text) |
| Comment created | `10057`, author "SupportPilot AI", `accountType: app` — the app's own `asApp()` path |
| Visibility recorded by Jira | `public: false` (JSM request API), `jsdPublic: false` (platform API) |
| Agent sees it | **PASS**: shown in the Jira issue view with the internal-note styling (`evidence-2026-12-07/01-…png`) |
| Customer does not see it | **PASS**: the portal page of IT-16 shows no comments (`02-…png`, `02b-…png`), and the customer-visible API list (`public=true&internal=false`) is empty. Positive control: the IT-17 portal shows its 3 public comments and hides its 2 internal ones. |

Limits: the portal was viewed by the request's reporter account, which also has agent rights, not by a separate customer-only account. The public-reply path was not exercised in this round.


## 7. Re-test on production v6.4.0 (2026-12-09 21:08 UTC)

Run in the built-in browser pane, signed in as an agent on `supportpilot-judge-test`. Production was last deployed at 2026-12-09 20:04:58 UTC, and the production installation on this site is up to date.

| Check | Result |
|---|---|
| Path | **Post as internal note** clicked in the production SupportPilot panel (no DEV badge) on synthetic request IT-19. The draft was replaced with `SYNTHETIC TEST 2026-12-09 - internal-note check for SupportPilot v6.4.0.` |
| Panel | "Internal note added: Your approved text was added to IT-19 as an internal note (agents only)." |
| Comment created | `10063`, author "SupportPilot AI", `accountType: app` |
| Visibility recorded by Jira | `public: false` (JSM request API), `jsdPublic: false` (platform API) |
| Approval line | Stored as `Approved by [~accountid:…]`. The platform API returns it as an ADF `mention` node ("@Mauro Frank"), not raw text. This confirms the fix in `0c95482`. |
| Customer does not see it | **PASS**: the customer-visible list (`public=true&internal=false`) still holds only `10058` and `10061`. |
| Analysis call | Recorded in the production logs at 21:06 UTC. |

Limits:
- The customer portal was not opened with a customer-only account. Customer visibility rests on the API list above.
- The id `10062` was skipped. It was not investigated.
- An earlier attempt the same evening, from a different browser, reported "posted" but no comment was created. It was not reproduced.
- The IT-19 panel also shows an MCP approval card, "MCP reply is being processed". **Correction (same evening):** this is not a stuck approval. The same card appears on IT-16, which never had one. When there is no approval, the `getMcpApproval` resolver returned `null`. The panel received a value without a status and drew its fallback card. Fixed on branch `fix/mcp-card-without-approval`: the resolver returns `{ status: "none" }`, and the panel reads it through `parseMcpApprovalResponse` and draws no card. Not yet deployed to production.
