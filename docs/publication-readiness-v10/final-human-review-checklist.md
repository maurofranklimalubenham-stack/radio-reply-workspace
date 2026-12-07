# v10 final human review checklist

File: `docs/video-v8-planning/v10/hyperframes-v10/renders/supportpilot-v10-2026-12-07.mp4` (SHA-256 `3db75ba3…7e64b`, 3:05.77).

**Technical validation is done. Human approval is not.** No one has listened to this mix or watched it in real time, including the agent that built it. Only you can approve it.

## A. Technical validation already done (measurements, not listening)

| Check | Result | Status |
|---|---|---|
| Duration | 185.767 s (3:05.77), under the 5:00 limit | PASS |
| Video | H.264 High, 1920×1080, 30 fps constant, BT.709 | PASS |
| Audio | AAC-LC 48 kHz stereo; −19.8 LUFS integrated, true peak −2.1 dBFS, loudness range 3.1 LU; no clipping (peak below −1 dBFS) | PASS |
| Voice / music balance (pre-render mix of the same settings) | voice −23.0 LUFS, music −33.1 LUFS, about 10 LU apart | PASS (objective) |
| Music present in the final render | the render audio matches the track at zero offset (correlation 0.267 against ≤ 0.003 for shifted controls; every 10 s window 0:05–2:45 matches); silent after 2:54 | PASS (objective) |
| Voice joins | 9 joins, all at −70 to −95 dB RMS, no sample jump — no click detected | PASS (objective) |
| Gaps | no pause over 1 s inside the narration; 12.5 s of intended silence over the QR card | PASS (objective) |
| Captions | 59 cues; all 385 spoken words covered; no overlaps; 1.43–3.90 s per cue; max 19.6 characters/s | PASS (objective) |
| MF avatar initials | none in 372 frames (0.5 s apart); positive control 1.000 | PASS |
| Mouse pointer over content | none; positive control 0.999 | PASS |
| "refund has been issued" fragment | only an unreadable blur, including the widest frames at 1:55.5–1:56 | PASS |
| QR code | decodes to `https://devpost.com/software/supportpilot-ai-w4mz2d` at 2:45, 2:55, 3:04.5 | PASS |
| Objective defects found | **none** | — |

Full details: `docs/video-v8-planning/v10/RENDER-REPORT.md`, `CAPTION-REVIEW.md`, `EVIDENCE-GAPS.md`.

## B. How to listen

- [ ] Once on **closed headphones** at a normal level, once on **laptop or desk speakers** at the level you would watch YouTube.
- [ ] On speakers, every word must stay clear over the music. On headphones, the music must not feel louder than "background".
- [ ] Watch in full screen at 100% size, not in a small window.

## C. Timestamps to check

| Time | What to check |
|---|---|
| 0:00–0:03 | Music fade-in (3 s) is smooth; first sentence starts cleanly |
| **0:08.9** | Voice join: block 01 → a different take of block 02. Do the tone, loudness and room sound match? |
| **0:12.9** | Voice join: back to block 01 |
| 0:20.5 | Join: block 03 starts |
| **0:37.3** | Join where a sentence was removed (fallback). Does the pause sound natural? |
| 1:04.0 | Join: block 04 starts |
| 1:12–1:15 | Fastest caption ("The panel confirms the change, and Undo restores"). Is it readable in time? |
| 1:19–1:31 | Draft: readable, no pointer, "NAME" box covers the name. One line of the draft falls between the two crops; does the cut read well? |
| 1:31–1:38 | Approved reply and portal: avatar, comment text, reporter email and approver name unreadable |
| **1:37.6** | Join where the MCP sentences were removed (start of the Rovo section) |
| 1:37–1:55 | Rovo shots: approval code hidden; labels say "separate integration" |
| 1:55–2:05 | Security notice readable; the top-edge "refund" line unreadable |
| **2:11.3** | Join where the "Inside Jira" sentence was removed |
| 2:11–2:33 | External MCP and retention cards: wording matches what you want to claim |
| 2:48–2:53 | Music fade-out (5 s) ends with the last word, with no abrupt cut |
| 2:53–3:05 | 12.5 s silent QR hold. Does silence here feel intended, or like the video stalled? Scan the QR with a phone. |
| Every cut (0.5 s pushes) | Motion is smooth; labels do not flicker or collide |

Join times in bold are edits inside a narration block; the rest are block boundaries.

## D. Items only you can approve

- [ ] **Audio mix approved** (voice clarity, music level, joins, fades, silent QR hold).
- [ ] **Picture approved** (no personal data you can see, transitions acceptable, captions readable).
- [ ] **Claims approved**: every sentence is something you are willing to stand behind. This includes "An internal note is visible to agents", now backed by the live test of 2026-12-07 (`deployed-app-verification.md` §6).
- [x] **Music origin recorded**: owner-generated (`music-license-verification.md`, 2026-12-07). Still open: the generation tool and plan.
- [ ] **Decision to upload**, separately from all of the above.

If anything here fails, the fix goes into the editable v10 project and a new render with a new file name. The current MP4 is not overwritten.
