# v10b plan — show that internal notes stay internal

Date: 2026-12-07. Status: **plan only.** Nothing has been copied, captured, generated or rendered for v10b.

## Goal

Add one short segment that compares the agent view and the customer view of the same request. It is based on the live test of 2026-12-07 (`docs/publication-readiness-v10/deployed-app-verification.md` §6): note `10057` on synthetic request IT-16 is internal in Jira and absent from the portal.

Message: SupportPilot respects the line between internal communication and communication with the customer.

## What does not change

- v10 stays exactly as it is: project folder, MP4 (`supportpilot-v10-2026-12-07.mp4`, SHA-256 `3db75ba3…e64b`), audio and docs. v7, v8 and v9 stay untouched.
- v10b is a **copy** of `v10/hyperframes-v10/` into `v10b/hyperframes-v10b/`. All edits happen in the copy.
- The existing narration and shots stay, including the 1:23 line "An internal note is visible to agents; an approved reply is public." over the audience buttons.
- Music: same owner-generated track, same settings. The track is 4:45 long, so it still covers the longer video. Its fade-out still ends with the last word.

## Where the segment goes

At **1:37.605**, between the end of block 04 ("…and the customer can see it in the portal.") and the start of the Rovo block. This follows the public-reply example, so the two audiences sit side by side in the story. Everything after 1:37.605 moves later by the new block's length (about 13 s).

## New narration (block 04b, about 31 words, about 13 s)

Proposed text, for your approval:

> Internal notes stay internal. Here, an agent posts a note from the SupportPilot panel. In Jira, agents see it, marked internal. In the customer portal, the same request shows nothing.

Every clause matches the test: the panel's **Post as internal note**, the internal styling in Jira, and the empty portal activity. There is no broader claim, such as "never visible anywhere".

Generation follows the 2026-12-06 precedent (`11-narration-revision-2026-12-06.md`): ElevenLabs voice **Frank** (your clone), model Eleven v4, stability 0.50, similarity 0.81, MP3 44.1 kHz. Request the timestamps (alignment) with it, so the captions can be built the same way as the other blocks. The new file goes into a dated folder; no existing narration file is replaced.

## Shots (about 13 s)

| Time in block | Shot | Source | Treatment |
|---|---|---|---|
| 0–2.5 s | Panel buttons, "Post as internal note" highlighted | existing `draft-actions-v10.png` (already in v10) | a soft highlight ring on the internal-note button; no fake click or pointer |
| 2.5–7.5 s | **Agent view, IT-16** | new capture of the Jira issue view, note `10057` | keep "SupportPilot AI", the yellow internal background and the lock icon readable. **Blur the note body** (synthetic test text) and cover the "Approved by" account-ID line, names and avatars. Label: "AGENT VIEW · JIRA · SYNTHETIC TEST REQUEST · 7 DEC · TEXT BLURRED" |
| 7.5–13 s | **Customer portal, same request** | new capture of the IT-16 portal page | the Activity section is empty, with only "Add a comment". Cover the reporter name and avatars. Label: "CUSTOMER PORTAL · SAME REQUEST · NOTE NOT SHOWN" |
| last ~2 s | Optional: both views side by side | the two captures above | only if it reads cleanly at 1920×1080 |

Left out on purpose:
- The **IT-17 control**. It stays in the evidence folder as proof that the portal shows public replies, but it is not shown as evidence of the internal note. That avoids reusing the IT-17 capture you flagged.
- The readable test text.

## Captures

The browser pane captures are capped at 800×448, too small for a sharp crop. Plan:
1. **Pane at 2× page zoom.** Read-only: the request is not changed and no comment is posted. Crop only the comment card and the portal activity area, and check the result is sharp at its final size.
2. **Fallback, if step 1 is still soft:** you take two full-screen captures (Win+Shift+S) of the same two pages in your own browser at 1920×1080. I do the redaction.

Raw captures stay outside the repository. Only redacted files go into `v10b/hyperframes-v10b/assets/images/`, with their SHA-256 recorded in an ASSET-MAP row.

## Build and checks

- Extend `build_v10.py` (copied as `build_v10b.py`) with the new block, shots and offsets. Regenerate `TIMELINE.json`, `index.html` and the captions (same 10-word / 58-character rules).
- Run `hyperframes check`, then snapshots at the new segment, then a Studio preview for you. **No render until you approve the preview.**
- After an approved render, repeat the v10 checks:
  - avatar initials and pointer scans;
  - QR decode;
  - loudness: target about −20 LUFS integrated, true peak below −1 dBFS;
  - captions: full word coverage and no overlaps;
  - the join from block 04 to 04b to Rovo has no click;
  - music present: the correlation check.
- New checks for v10b: no account ID, email or real name in any new frame; the note text is unreadable.
- Expected length: about 3:19, under the 5-minute limit.
- Docs: YouTube chapters after 1:37 move by the new length. A new "1:37 Internal notes stay internal" chapter could be added. Add a v10b render report, and point the readiness files at v10b only if you choose it over v10.

## Approvals needed, in order

1. The narration text above, or your edit of it.
2. Generating that block on ElevenLabs. This sends only the narration text to your ElevenLabs account and uses its credits. Alternatively, you generate it yourself in the ElevenLabs interface, as on 2026-12-06.
3. The Studio preview, before any render.
4. The v10b render.

Uploading and Devpost stay separate decisions.
