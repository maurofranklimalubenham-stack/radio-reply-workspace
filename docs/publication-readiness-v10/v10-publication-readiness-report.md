# SupportPilot AI v10 — publication readiness report

Date: 2026-12-07. Candidate: `docs/video-v8-planning/v10/hyperframes-v10/renders/supportpilot-v10-2026-12-07.mp4` (SHA-256 `3db75ba32f209b62d35b834dcf96ab4d34da68bec9fcf109e1f1f47d0ac7e64b`, 3:05.77).

## Outcome: **NOT YET PUBLICATION READY — waiting only on the owner's own review and decision**

No technical blocker remains: the deployed app's internal note was tested live and stays private (2026-12-07), and the music is recorded as owner-generated. What remains is yours: the audiovisual review, which is technically clean and waiting for the owner's own viewing and listening.

| Requirement | Status | Evidence |
|---|---|---|
| Audio/video technical inspection | **PASS** | `final-human-review-checklist.md` §A; `../video-v8-planning/v10/RENDER-REPORT.md` |
| Audio/video human approval | **PENDING HUMAN REVIEW** | checklist §B–D |
| Music origin | **PASS** (owner's statement, 2026-12-07) | `music-license-verification.md`: owner-generated track, preserved unchanged, present in the render (correlation check). Open detail: generation tool and plan. |
| Internal-note fix in source | **PASS** | `deployed-app-verification.md` §1–3: dedicated JSM endpoint with `public: false`; 110/110 tests, build, lint |
| Internal-note fix in the deployed app | **PASS** (rev. 2) | `deployed-app-verification.md` §4: production major version 6 deployed 2026-12-04 21:20 UTC, after the fix merged at 20:30; `forge/` source identical to `17eec59` before and after the deploy; both production installations, including the judge test site, on version 6 and up to date |
| Functional test on a test site | **PASS** (2026-12-07) | `deployed-app-verification.md` §6, `evidence-2026-12-07/`: app-posted note `10057` on IT-16 is internal (`public: false`), visible to agents, absent from the portal |
| Competition compliance of the video | **PASS**, except the internal-note claim, which depends on the test above | table below |
| Documentation | **PASS** | this folder |

## Competition compliance of the v10 video

Checked against the judging report's findings.

| Point | Status | Evidence |
|---|---|---|
| "No data leaves Atlassian" restricted | PASS | The video never says it. It says the model is accessed through Forge and explains the external-MCP data path on a card labelled "data-path explanation · no MCP run shown". The panel line "No data leaves Atlassian cloud." is cropped out of the draft shot. |
| No false implication of an external MCP run | PASS | Card note: "This video does not demonstrate an external MCP run." No MCP footage. |
| Draft legible | PASS | 1:19–1:31, genuine e2e crops |
| Undo shown correctly | PASS | 1:14.6–1:19, genuine capture "Triage undone: Priority…" |
| Human approval clearly shown | PASS | Buttons at 1:23–1:31; approved reply in Jira and portal at 1:31–1:38; narration "Nothing is posted until an agent chooses an action." |
| Refund fragment absent | PASS | blurred; verified on the render |
| Pointer not over the draft | PASS | verified on the render |
| No personal data or unintended disclosure | PASS (machine and visual checks) | MF scan, redaction checks; human confirmation in checklist §D |
| Duration under 5 minutes | PASS | 3:05.77 |
| Internal-note claims match the deployed app | PASS | deployed version has the fix, and the live test confirms the note stays internal (`deployed-app-verification.md` §6) |
| Rovo shown accurately | PASS | labelled "separate integration · redacted test site"; approval code hidden |
| Music permission (rules) | PASS on the owner's statement | owner-generated, not third-party; see music file for the open tool/terms detail |

No new marketing claims were added. The YouTube title and description in `youtube-upload-package.md` only restate what the video shows.

## Actions taken in this pass

- Searched the repository for the music's provenance and licence; none found. Superseded on 2026-12-07 by the owner's statement that the track is self-generated; the track was preserved and confirmed present in the render.
- Read the diffs of `361c4e4`, `21109a5` and `17eec59`. Found that `361c4e4`'s message (property-endpoint PUT) does not describe its code (dedicated JSM endpoint with `public`), and that the scope change needs an installation upgrade.
- Ran the forge tests (110/110), type-check (pass) and lint (0 errors, 1 warning).
- Wrote the YouTube title, description, settings and upload checklist.
- Wrote this folder's five files.

Later passes on 2026-12-07: read-only Forge listings (rev. 2); then, with the owner signed in, one internal note on synthetic request IT-16 through the app's panel, plus read-only API and portal checks (rev. 3). Music origin recorded as owner-generated.

Not done, by design: no public comment, no Forge deploy, no commit, no upload, no Devpost change, no render, no change to v7/v8/v9 or to the v10 candidate MP4.

## Remaining risks

1. **Music**: recorded as owner-generated. If the generator's plan limits commercial use or registers tracks for Content ID, a claim is still possible; naming the tool and plan closes this.
2. **Internal notes**: tested live on 2026-12-07 (note `10057` on IT-16 stayed internal). Not yet checked from a separate customer-only account; the public-reply path was not re-run in that test.
3. **Post-then-check design**: even with the fix, a wrong-visibility comment would be reported but not undone (`deployed-app-verification.md` §2).
4. **Synthetic voice**: the narration is an ElevenLabs voice clone; YouTube's altered-content disclosure should be answered "Yes".
5. **Stale links**: the repository README lists guide `w1fqgxu2aj0`, while Devpost links `RewIS6fVUaw`.

## What you must do personally

1. Watch and listen using `final-human-review-checklist.md`.
2. ~~Settle the music~~ — origin recorded on 2026-12-07 as owner-generated. Remaining: name the generation tool and plan (`music-license-verification.md`).
3. ~~Check the deployed version~~ — done on 2026-12-07: version 6, after the fix.
4. ~~Run the internal-note test~~ — done on 2026-12-07 with you signed in (`deployed-app-verification.md` §6, redacted evidence in `evidence-2026-12-07/`).
5. Then decide on the upload, using `youtube-upload-package.md`.

The v9 records in `docs/publication-readiness-v9/` are unchanged.
