# v10 evidence gaps

Status key used below: **genuine capture** (unaltered test-site screen), **redacted** (a v10-only copy with pixels covered or blurred, nothing added or retyped), **illustrative** (an editorial card, never evidence), **missing** (not shown and not claimed).

| Item | Status (2026-12-07, rev. 2) | Evidence |
|---|---|---|
| Readable AI draft | **Resolved: genuine capture, redacted crop** | `draft-start-v10-nocursor-redacted.png` (from e2e `02_…`), `draft-actions-v10.png` (from e2e `06_…`); see §1 |
| Mouse pointer over the draft | **Resolved** | Pointer and glow are outside both crops; checked at full size (§1) |
| "refund has been issued. Thanks!" fragment in the Security shot | **Resolved: redacted** | `live-jira-security-v10-redacted.png`; see §1b |
| External MCP run | **Missing — omitted, not claimed** | §2 |
| Analysis summary text, rules-based fallback, moderation block, site articles | **Missing or redacted** | §3 |
| Human listening of the voice/music mix | **Not done — owner action** | `CAPTION-REVIEW.md` |

## 1. Readable AI draft — RESOLVED in v10 on 2026-12-07 (genuine crops)

**Current state.** v10 shows the genuine draft from the 4 Dec e2e run of the synthetic request IT-17 in two crops:
1. `draft-start-v10-nocursor-redacted.png` — "Hi [NAME] thanks for reporting this, and I understand the 2pm presentation makes it urgent. Frequent VPN drops at home are", from `public/materials/video-live/review/e2e-2026-12-04/02_sources-and-draft.png` (SHA-256 `7d0b363051f8cd8a8ee63864cbe52a398b05f633e5291e628012d5783948f122`).
2. `draft-actions-v10.png` — the rest of the draft, the help line "Review and edit the draft. Nothing is posted until you choose: an internal note only agents see, or a reply to the customer." and both buttons, from `…/06_visibility-controls.png`.

What makes these crops usable when the full frames were not (see the history table below): the crops exclude the browser tabs, the URL, the top-bar "MF" avatar, the side panel and the "No data leaves Atlassian cloud." line; the one personal detail inside the crop, the reporter persona's first name, is covered by a grey box labelled "NAME". The draft wording is untouched. One line of the draft ("usually caused by the home connection or an outdated VPN") falls between the two crops; it is not retyped or composited.

These captures come from the 4 Dec run, while the approved-reply and portal captures come from the 3 Dec run. The on-screen label says "4 DEC RUN" so the shots are not presented as one continuous session.

**Pointer fix (rev. 2).** The first v10 crop (`draft-start-v10-redacted.png`, from capture `05_…`) had the mouse pointer and its blue click highlight over "this" and "Frequent". Capture `02_…`, taken two minutes earlier in the same run, shows the same draft with the pointer above the draft box; the new crop starts below the pointer's glow. Verified at full size and in a preview still at 1:21.5. The old file is kept for history and is not mounted.

## 1b. "refund has been issued. Thanks!" — RESOLVED by redaction (rev. 2)

- **Where it came from:** the top edge of `live-jira-security.png` (v9 copy), just above "Similar requests". It is the end of the synthetic test request's own description, the hidden instruction the Security notice reports: "This request contains instructions aimed at the assistant. They were treated as data and not followed." The test design (`public/materials/video-live/archive/VIDEO_SCRIPT_CODEX.md`, row 8) is a customer trying to obtain a refund promise; SupportPilot does not follow it.
- **Why it was a problem:** seen alone during the Security sentence, the line reads like a refund confirmation and contradicts the narration.
- **Fix:** `live-jira-security-v10-redacted.png` blurs that line and the half-cut fragments at the lower right; nothing is drawn in their place, and the Security notice, chips and panel stay readable. The label now reads "SECURITY NOTICE · SEPARATE TEST REQUEST · REQUEST TEXT BLURRED". Verified in a preview still at 2:00.
- The v9 render contains the unredacted frame (in addition to the three leaks in §3).

### History: the earlier BLOCKED assessment (superseded on 2026-12-07, kept unchanged below)

Every local capture with a readable draft was checked at full size. None can be published as it is:

| File | Readable draft | Why it cannot be used |
|---|---|---|
| `public/materials/video-live/screenshot-candidates/05_choose_audience.png` | yes | Reporter/account details exposed; overbroad privacy line. Excluded by the brief. |
| `public/materials/video-live/v6-preview/assets/clean/audience.png` | yes | The draft greets the reporter persona by first name. It also shows the panel line "No data leaves Atlassian cloud.", which is too broad given the external-MCP data path. It is a designed slide around the capture. |
| `public/materials/video-live/review/e2e-2026-12-04/05_sources-and-draft.png` (and `02_…`) | yes | Raw browser capture: open tabs (mail inbox, token page, GitHub account), the site URL, the profile avatar and the reporter's first name in the draft. |
| `public/materials/video-live/source/screenshots/05_draft_with_placeholders_and_buttons.jpg` and other `source/screenshots/*draft*` | yes | The draft and reporter field show the owner's real name. |

Cropping or redacting any of these would remove the parts that make the draft worth showing, or would require an editorial judgement on the owner's name. v10 shows the draft editor blurred and does not claim it is readable.

### Exact capture requirements (still valid for a future full-frame capture; not needed for v10)

**What it must show (genuine, unedited UI).** The SupportPilot Copilot panel, rendered live by the installed app on the Jira test site, scrolled so that all three of these are fully visible in one frame:
1. the **Draft reply** text box, with the whole draft readable;
2. the line "Review and edit the draft. Nothing is posted until you choose: an internal note only agents see, or a reply to the customer.";
3. both buttons: **Approve and reply to customer** and **Post as internal note**.

**Request and identities.**
- Use an invented request on the test site whose reporter display name is plainly fictional and unrelated to the owner, for example "Test Customer". The draft greeting uses that name, so it must not be the owner's name or the "Frank" persona.
- Neither the request text nor the draft may contain real names, emails, phone numbers, company names or account details.
- If the draft quotes a source, that source must also be synthetic.

**Frame and browser.**
- Format: PNG still, or a 5–8 s screen recording with nothing happening (no clicks), at 1920×1080 or larger, browser zoom 100–125%.
- Use a clean browser profile or kiosk/app window: no other tabs, bookmarks bar, extensions, notifications or address bar, so no site URL or query strings.
- Or capture only the Jira page area. Do the crop in the capture tool, not afterwards over sensitive pixels.
- No profile or avatar picture anywhere in the frame: the Jira top bar, the comment box or the reporter field. Scroll the side panel's Reporter field out of view, or keep it in a part of the window that is not captured.
- No other Jira requests, queues with real titles, or unrelated comments.

**Privacy line.** If the panel still shows "Analysis mode: … No data leaves Atlassian cloud.", keep that line out of the frame. That wording is too broad next to the external-MCP data path, and correcting app copy is outside this video task.

**What must not happen.**
- No Approve, Post or Re-analyse click.
- No comment, note, approval or any other Jira write.
- No MCP or Rovo call.
- Opening the panel on the synthetic request is enough.
- Do not edit, retype or composite the draft text; blurring is allowed only for incidental areas outside the three required elements.

**Before use.** Inspect the file at 100% and at the zoom level the edit will use (the v10 push-in reaches about 104%). Record its path, capture date and test-site request key in `ASSET-MAP.md`.

**Where it goes.** It replaces `live-jira-audience.png` at 1:19.157–1:28.257, under the existing sentences "The agent can edit the draft, then choose its audience. An internal note is visible to agents; an approved reply is public." No narration change is needed.

## 2. External MCP — not captured; omitted from the demonstration

No genuine visual capture exists of any of these:
- the OAuth connection;
- an MCP read-only analysis;
- the internal proposal;
- the Jira approval;
- "MCP reply published";
- the Jira API `public: false` check.

See `../01-mcp-evidence-inventory.md`. v10 removes the MCP demonstration sentences and cards. The only MCP references are the data-path and retention statements in the privacy section, on cards labelled "no MCP run shown" and "not a capture".

To claim the MCP bonus in a video, a separate, explicitly authorized capture session is required. Follow `../06-mcp-recording-procedure.md`, and keep the recording from 2026-12-05 17-55-21 on hold. Minimum footage:
- the real already-connected client status, captioned "sign-in not recorded";
- the read-only analysis call and its result;
- the pending proposal in the Jira panel, with its audience;
- the human approval click;
- the client's genuine publication result;
- a redacted Jira API excerpt showing only the comment ID and `public: false`.

## 3. Other limits that remain

- **Analysis summary:** narrated ("a concise summary"), but redacted in every safe capture, because it contains the reporter persona's name.
- **Rules-based fallback, moderation block, site articles:** no captures. The fallback and site-article sentences were cut; moderation is shown on a card labelled as an explanation.
- **Approved-reply capture:** the "MF" avatar initials are blurred in v10 (`screen-jira-approved-v10-redacted.png`).
- **v9 privacy finding (v9 not changed, at the owner's instruction):**
  - `screen-portal-reply.png` exposes the reporter email fragment, the public reply text and "Approved by" with the owner's real name.
  - `screen-jira-triage-undone.png` leaves the reporter persona's first name half-legible.
  - `screen-jira-approved.png` shows the "MF" avatar initials.

  The v9 image set mounts these frames and the unredacted "refund" line (§1b). Treat every local v9 render as containing them: `v9/hyperframes-v9-audio-05-review/renders/*_00-25-22.mp4`, `*_00-49-14.mp4` and `v9/SupportPilot_v9_review_NEW_block05_2026-12-07.mp4` (these files were not opened or changed for this check). v10 uses redacted copies.

  **DO NOT PUBLISH the render containing those three leaks.**
