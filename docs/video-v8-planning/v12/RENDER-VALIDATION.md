# v12 render validation (8 Dec 2026)

## File

| Field | Value |
|---|---|
| File | `docs/video-v8-planning/v12/supportpilot-v12-draft-2026-12-08.mp4` |
| SHA-256 | `a8195ae07465971a78580fc3494a899647c6e84e7d23677639a6556e25f04baa` |
| Size / duration | 8,778,096 bytes; 151.8 s (4554 frames) |
| Format | H.264 1920×1080, 30 fps; AAC 48 kHz stereo |
| Published | The owner uploaded this file to YouTube (`https://youtu.be/VdxwCPJgTeE`, public, 152 s, 8 Dec 2026), and the Devpost page embeds it. |
| Subtitles | `supportpilot-v12-2026-12-08.en.srt` (36 cues). Not yet uploaded to YouTube. |

Source footage: the OBS recordings `2026-12-08 13-18-22.mp4`, `14-33-22.mp4` and `14-40-35.mp4` (`RAW-TAKE-LOG.md`). No shot comes from `2026-12-05 17-55-21.mp4`, which is on hold.

## 1. Does it answer Devpost's request (4 Dec 2026)?

- **Live footage: 126.8 s of 151.8 s (83.5 %).** It is a live screen recording of the Forge app working inside Jira Service Management (agent issue view, IT-21 and IT-20) and the JSM customer portal. The rest is a 3.5 s title card and the 21.5 s Devpost QR end card. There are no slides, screenshots or mockups in the body.
- **Speed-up disclosed.** Shots play at 1.47–4.80×. A "Footage sped up" pill sits in the bottom-right corner during every shot faster than 1.05×, i.e. 12.0–130.3 s. One frame per shot was checked: the pill never covers the SupportPilot panel, "Approved by" or a redaction. The opening portal shot plays at 1.00× and has no pill.
- **Length:** 2:31.8, under the 5-minute limit.

## 2. Privacy: every-frame identifier scan

Script: `id_scan_v12.py`, run on all 4554 frames at half resolution with multi-scale `TM_CCOEFF_NORMED`. The templates come from unredacted source frames. Positive controls on unredacted frames score 0.84–1.0.

| Template | Max in render | Frames ≥ 0.80 | Verdict |
|---|---|---|---|
| Customer first name (summary / reply / portal) | 0.791 / 0.752 / 0.660 | 0 | Clean |
| Test e-mail row | 0.596 | 0 | Clean |
| Owner's full name | 0.549 | 0 | Clean |
| Approver account ID, agent line 1 / line 2 / portal | 0.536 / 0.554 / 0.567 | 0 | Clean (controls: 0.864 / 0.875 / 1.0) |
| MF avatar (v11 template) | 0.853 | 477 | No leak. See the groups below. |
| MF avatar, v12 comment / top-bar templates | 0.816 / 0.815 | 15 / 15 | No leak. See the groups below. |

### MF-template hits, by group (each with an example frame)

| Group | Where | Verdict |
|---|---|---|
| 109.47–109.6 s (frames 3284–3288, peak 0.853) | Comment-box avatar position on the first Jira frames after the portal → IT-20 cut | **An existing redaction.** The greyed square still matches by shape. Example: frame 3285. |
| 85.6–109.6 s, Jira (position ≈240,400); 88.9–90.1 s (≈240,960) | Comment author avatar | **The app's own "SA" avatar** (purple circle, initials SA, author "SupportPilot AI"). It is not the MF avatar. Examples: frames 2640, 2685. |
| 99.7–109.4 s, portal (≈280,440 and ≈280,1000) | Comment author avatar in the portal | **The same "SA" app avatar.** Examples: frames 3030, 3177. |
| 110.1–110.5 s (v12 templates, 15 frames) | (1262, 674) on IT-20 while it loads | **A grey loading-skeleton circle.** Example: frame 3312. |

## 3. Redactions applied, and their checks

- **Approver account ID** `[712020:…]`: pixelated in the Jira internal note and public reply (2 lines), and in the portal (1 line). **"Approved by" stays legible**, because it shows that each posted reply records who approved it. Checked on frames at 84 s and 104 s.
- **MF avatar:** pixelated in the Jira top bar and comment box.
- **Agent-action badges** ("Opening a page", "Scrolling", "Clicking", "Typing", "Hovering", "Reading page", "Finding on page") from the browser pane: removed by inpainting. All 46 detection groups were checked before and after. Every one is a pane badge; no product lozenge ("Urgency", "Sentiment") was removed. Where a badge sat over text, the inpainting leaves a short local blur.

### Corrections made during validation

1. **Banner false positive, 3.5–12.0 s.** The badge colour detector matched the orange of the JSM portal's sample banner photo (bottom right, about 101×38 px, 254 frames) and altered it. That shot had no other detection: no account ID, no avatar, no badge. It now uses the **unredacted original frames** (`final.py`, overlay of `video_raw.mp4` for 3.5–12.0 s). Four frames were checked (3.6, 6.0, 9.0 and 11.9 s). **For the next version:** do not run the badge detector on the portal banner. The badge colour range, HSV H 2–14, S 120–225, V 140–235, also matches that photo.
2. **Portal → IT-20 cut, frames 3278–3295.** The ±2-frame union of detections crossed the cut, so the portal's account-ID box sat over Jira reply text for 1–2 frames (≈0.07 s). Those frames were re-masked from the raw footage using only each frame's own detections (`patch_cut.mp4`) and overlaid in the final render. Checked frame by frame: the portal ID is still pixelated in 3278–3283, and the Jira text is clean from 3284. **For the next version:** stop the temporal union at shot boundaries.

## 4. Audio, subtitles, narration

- **Loudness (EBU R128):** integrated −13.9 LUFS, LRA 5.1 LU, true peak −1.5 dBFS. No clipping. The narration was normalised to YouTube's −14 LUFS reference; v11 was −19.9 LUFS and had no stated target.
- **Narration:** the ElevenLabs MP3, placed paragraph by paragraph at pause ends (Whisper sentence starts). There is no speed change. "Every source is a link the agent can check" was removed (54.83–57.55 s of the MP3). A Whisper transcript of the final track confirms it is gone and finds no word fragment. `NARRATION-CODE-CHECK.md` holds the claim-by-claim check against the code.
- **Subtitles:** 36 cues using the script text, timed from Whisper word timestamps mapped to the edit. Sentence starts agree with the control transcript of the final track to within about 0.5 s.

## 5. QR (D4)

- The end card runs 130.3–151.8 s (21.5 s). The voice ends at about 139.6 s, followed by about 12 s of silence.
- The QR is static: the mean frame-to-frame change in the QR box is at most 0.275 of 255, which is compression noise only. Its code area is 451 px.
- It decodes to `https://devpost.com/software/supportpilot-ai-w4mz2d` in 43 of 43 checks (every 0.5 s) and in 22 of 22 (once a second) on this file.

## 6. Not verified by the agent

- Listening. The owner must watch the whole video with the final audio, listen to the cut at about 55 s, and read the subtitles straight through.
- That the YouTube copy is byte-identical to this file. The owner states it is this file, and the publish time (18:22 UTC) is after this render (17:22 UTC).
