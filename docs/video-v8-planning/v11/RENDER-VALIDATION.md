# v11 render validation — 7 Dec 2026

Status: **validation copy, not approved, not published.** Nothing was uploaded, replaced or committed.

## 1. Files

| File | SHA-256 | Size |
|---|---|---|
| `hyperframes-v11_2026-12-07_20-15-19.mp4` (export supplied by the owner) | `b28c700a9cc112b5189e40d29e8c5804f84539175b3568916a769746677018d5` | 19,703,177 B |
| `hyperframes-v11/renders/supportpilot-v11-2026-12-07.mp4` (agent CLI render) | `372e7f62eb75b42a144d07b6ecc63b0a335d973771e74a463feb38d51deb4e99` | 26,343,785 B |

Both are the same video in a different encode:
- Decoded audio is bit-identical (PCM MD5 `bafb70b828ccc80916a2e9ed52a598a3` for both).
- Video PSNR between the two files is at least 45.8 dB on every one of the 5,130 frames (median 53.2 dB, mean 52.6 dB). That is encoder noise only, with no change in content.
- No source composition changed after the render: only Studio thumbnails and transcode cache are newer.

All results below were measured on the owner's export, or on the agent render where noted. They hold for both files.

## 2. Integrity and duration

- h264 1920×1080, 30 fps, **5,130 frames, 171.000 s (2:51.0)**; AAC 48 kHz stereo.
- `ffmpeg -xerror` full decode: **no errors** (both files).
- Under the Codegeist 5-minute limit.

## 3. Name / identifier scan (every frame)

Scanned every frame at half resolution with multi-scale template matching (TM_CCOEFF_NORMED, scales 0.8–2.3). Templates came from unredacted source frames of the 3 Dec recordings. Positive controls on those source frames scored 0.83–1.00.

| Template | Max in render | Frames ≥ 0.80 |
|---|---|---|
| Customer first name — summary | 0.746 | 0 |
| Customer first name — reply | 0.760 | 0 |
| Customer first name — portal | 0.657 | 0 |
| Test email row | 0.589 | 0 |
| Owner full name | 0.558 | 0 |
| "MF" avatar | 0.857 | 465 → **all false positives, see below** |

The "MF" avatar hits were located frame by frame (every 3rd frame) and each region was inspected:
- 0:05.0–0:08.4: the green check icon of the "Request submitted successfully" toast.
- 1:30.7–1:35.5: the purple **"SA"** (SupportPilot AI app) avatar on the posted reply.
- 1:42.3–1:49.4: the same "SA" avatar on the internal note.

These three runs account for all 465 frames. No "MF" avatar appears anywhere.

## 4. Emails, avatars, full names, other identifiers (visual)

- I read contact sheets at 1 fps for the whole video, plus 10 fps full-resolution strips around the triage reload (1:08–1:11) and the scene change at 1:48–1:50.
- Email field: covered by "EMAIL HIDDEN" (0:00–0:05).
- Customer first name: covered by "NAME" tags in the summary, triage reloads, reply and portal reply, and close still. No bare name was seen in any frame, crossfades included.
- Approval code: shown as "[APPROVAL CODE HIDDEN]" (Rovo, 2:11–2:15).
- The only avatar is the app's "SA". Not visible anywhere: address bar, account IDs, reporter column, "Approved by @…".
- Remaining text: the synthetic ticket text, "IT Support" and the pronoun "his" in the AI summary. None of these identifies anyone.

**Result: no residual identifier found.** Nothing blocks approval on privacy grounds.

## 5. Transitions and mask motion — cosmetic notes (not privacy)

1. **≈1:09.0**: for 1–3 frames (≤ 0.1 s) the timed NAME tag appears over the "Undo" button, just before the panel reloads into the Summary line. The tag is early, not late, so no name is exposed. Barely visible at speed. Optional fix: start that tag window about 3 frames later in `tools/cut_clips.py` (c09).
2. **1:49.0–1:49.4**: the internal-note scene ends and the injection scene fades in from the background instead of crossfading over it, so you get a brief pale frame. It is soft and reads as a dip.
3. 0:08: an empty frame, then Jira's own loading skeleton (0:09). This is genuine footage of the page loading.
4. Punch-ins and tags move together: a tag stays on its text during every punch-in sampled.

## 6. QR, audio, sync, loudness

- **QR:** cv2 decodes `https://devpost.com/software/supportpilot-ai-w4mz2d` on every sample from **2:27.0 to 2:51.0**. That is 24 s readable, against the ≥ 12 s required, and the last 13 s of audio are silent. The panel is static: mean pixel change from 2:30 onward is ≤ 1.7/255, from encoder noise and the panel's gentle slide only. Code area 423 px.
- **Loudness (EBU R128):** integrated **−19.9 LUFS**, LRA 3.0 LU, true peak **−2.4 dBFS**. No clipping. This is about 5 LU quieter than YouTube's −14 LUFS reference, so YouTube will not turn it down. It may sound slightly quiet next to other videos.
- **Sync:** at the narration segments that start after a clear pause, speech begins 0.06–0.48 s after the planned segment start (the lead-in silence inside each clip). There is no drift across the video: 1:35.8, 1:49.8 and 2:18.8 are each within +0.15 s. Captions use the same alignment.
- **Not verified:** no human has listened. The agent cannot confirm the N1/N2 joins, pronunciation or music balance by ear. N1/N2 are pause-anchored, not speech-recognised.

## 7. Verdict

- **Technically valid:** decode, duration, QR and loudness pass.
- **Privacy scan:** no residual identifier. The only scanner hits are explained false positives.
- **Open before approval:** a human listening pass, and the owner's decision on the two cosmetic notes in §5.
- v11 remains a **validation version**. No upload, no YouTube or Devpost change, and no earlier version replaced.

## 8. Fixes after validation (owner: "Yes, fix both") — not yet rendered

1. **NAME tag one frame early (≈1:04 and ≈1:09).** A per-frame check of the source found two clips with a one-frame lead. In c08 the name is visible in frames 97–149, but the tag started at frame 96. In c09 the name is visible in frames 63–104, but the tag started at frame 62, over "Undo". The tag windows in `tools/cut_clips.py` now start at 3.215 s and 2.085 s. Both clips were recut, and in the new clips the tag is on in exactly frames 97–149 and 63–104. The window ends were already exact.
2. **Scene changes dipped to the background.** Each scene's `#root` had an opaque background, so the incoming scene covered the outgoing one at once, and every between-scene crossfade became a 0.4 s fade from a blank page. This affected 1:35.6, 1:49.5, 1:59.9 and 2:18.4. The scene root is now transparent (`SCENE_CSS` in `tools/build_v11.py`). The main root keeps `#eef2f7`, so nothing changes outside the transitions. Snapshots taken during each crossfade show both scenes blending, with tags still on their names.

`hyperframes check`: passed, 0 errors. The 9 warnings are the same as before: 22–24 px provenance tags and QR small print. Timing, narration and QR are unchanged.

**Still to do:** render a new validation file and rerun the every-frame identifier scan, the QR decode and the loudness check on it. The existing renders are kept unchanged.

---

# v11b render validation — 8 Dec 2026

Status: **validation copy, not approved, not published.** Nothing was uploaded, replaced or committed.

## File tested

`hyperframes-v11/renders/supportpilot-v11b-2026-12-07.mp4`
SHA-256 `77ee35889461be0e71a81d63ac0fd263d525e1b3337325bc0e4dcf57402f035e` · 25,014,716 B

The changes from v11 are the two fixes in §8 above (NAME tag start in c08/c09, transparent scene roots). Nothing else changed.

## Results measured on v11b itself

| Check | Result |
|---|---|
| Integrity | h264 1920×1080, 30 fps, **5,130 frames, 171.000 s**; AAC 48 kHz stereo; `ffmpeg -xerror` full decode: no errors |
| QR | cv2 decodes `https://devpost.com/software/supportpilot-ai-w4mz2d` on every sample from **2:27.0 to 2:51.0** (48/48) |
| NAME tag edges | 1:04 and 1:09 read at 30 fps: the tag appears in the same frame as the Summary line, never over "Apply triage", "Summary" or "Undo" (`validation-v11b/tag_edge_*.png`) |
| Crossfades | 1:35.6, 1:49.5, 1:59.9, 2:18.4 read at 10 fps: both scenes blend, no blank or background frame, tags stay on their names (`validation-v11b/crossfades_v11b.png`) |

## Identifier scan — every frame of v11b (8 Dec, 11:00 run, exit 0)

The method is the same as for v11: half resolution, 22 scales from 0.8 to 2.3, TM_CCOEFF_NORMED, and templates from unredacted source frames (the templates themselves are not stored in the repo). Positive controls: 0.83–1.00 for every template that should match.

| Template | Max in v11b | Frames ≥ 0.80 |
|---|---|---|
| Customer first name — summary | 0.746 | 0 |
| Customer first name — reply | 0.761 | 0 |
| Customer first name — portal | 0.657 | 0 |
| Test email row | 0.574 | 0 |
| Owner full name | 0.561 | 0 |
| "MF" avatar | 0.865 | **496** |

**Review of all 496 avatar-template hits.** A second pass located every one of the 5,130 frames, at every scale, and recorded the position of each hit (`validation-v11b/mf_hits_v11b.json`). The hits form four runs. Within each run the position does not move at all, so every frame in a run shows the same object. I opened the first, strongest and last frame of each run (`validation-v11b/mfb_all.png`):

| Run | Frames | Position (x, y), size | Classification |
|---|---|---|---|
| 0:05.0–0:08.7 | 113 | (208, 528), 40 px | Green check icon of the portal's "Request submitted successfully" toast |
| 1:30.7–1:31.3 | 21 | (220, 90), 106 px | **"SA"** avatar of the SupportPilot AI app on the just-posted reply ("2 seconds ago"), enlarged |
| 1:31.4–1:35.9 | 135 | (122, 566), 90 px | Same "SA" avatar on the reply in Activity, including the crossfade into the internal-note scene |
| 1:42.3–1:49.8 | 227 | (64, 230), 70 px | Same "SA" avatar on the internal note, including the crossfade into the injection scene |

113 + 21 + 135 + 227 = 496: every hit is accounted for. **No "MF" avatar and no real identifier** appears in v11b. v11 had 31 fewer hits because those crossfades used to dip to a blank frame; now the "SA" avatar stays visible through them.

## Inherited from v11 (identical, not re-measured)

v11b's decoded audio is bit-identical to v11's (PCM MD5 `bafb70b828ccc80916a2e9ed52a598a3`), so the v11 audio results apply unchanged. To confirm, loudness was measured again on v11b: −19.9 LUFS, LRA 3.0 LU, true peak −2.4 dBFS, the same as v11.
- Loudness, as above.
- Narration sync: no drift.
- Narration files: the approved blocks, with unchanged SHA-256.

## Verdict for v11b

- **Privacy:** every frame was scanned and every hit reviewed. No residual identifier found, so nothing blocks approval on privacy grounds.
- **Technical:** decode, duration, QR, tag edges and crossfades pass.
- **Still open before approval:** a human listening pass, which the agent cannot do. After that comes the owner's explicit approval.
- No upload, YouTube or Devpost change, or replacement of earlier versions without that approval.

Evidence: `validation-v11b/` holds the scan logs, the hit list, the review sheets, the two scripts and SHA256SUMS.txt.

## Owner approval — 8 Dec 2026

**v11b approved by the owner** ("Approve v11b"). The approved file is `hyperframes-v11/renders/supportpilot-v11b-2026-12-07.mp4`, SHA-256 `77ee35889461be0e71a81d63ac0fd263d525e1b3337325bc0e4dcf57402f035e`.

- The approval message did not say whether the human listening pass was done. The agent has not listened, and cannot.
- The approval covers the video only. No upload, YouTube or Devpost change, commit, or replacement of earlier versions has been made; each needs its own explicit instruction.
- Earlier renders (v7–v11) are unchanged. That includes the render whose leaks are recorded in EVIDENCE-GAPS.md, which must still not be published.
