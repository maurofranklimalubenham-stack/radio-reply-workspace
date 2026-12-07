# v10 render report — 2026-12-07

Exported on the owner's explicit approval ("Approved, export the v10 MP4"). Local file only: not uploaded, not published, not shared.

## File

| Field | Value |
|---|---|
| Path | `hyperframes-v10/renders/supportpilot-v10-2026-12-07.mp4` |
| SHA-256 | `3db75ba32f209b62d35b834dcf96ab4d34da68bec9fcf109e1f1f47d0ac7e64b` |
| Size | 61,953,070 bytes |
| Written | 2026-12-07 14:07 UTC |
| Tool | `npx --yes hyperframes@0.10.15 render . -q delivery` (render time 7 min 12 s, exit 0) |

## Technical measurements (ffprobe, ffmpeg ebur128)

| Measure | Value |
|---|---|
| Duration | 185.767 s (3:05.77); composition 185.759 s |
| Video | H.264 High, 1920×1080, yuv420p, BT.709, 30/1 fps constant, 5,573 frames, ≈2.48 Mb/s |
| Audio | AAC-LC, 48 kHz, stereo, ≈179 kb/s |
| Integrated loudness | −19.8 LUFS (threshold −30.1) |
| Loudness range | 3.1 LU |
| True peak | −2.1 dBFS |

The render is about 3 LU louder than the in-memory check mix (−22.8 LUFS); v9's HyperFrames render measured the same −19.8 LUFS, so this is the renderer's mix level, not a setting change. True peak stays under −1 dBFS.

## Content checks on the render (372 frames, one every 0.5 s)

| Check | Method | Result |
|---|---|---|
| "MF" avatar initials | Multiscale template match against two MF crops (comment avatar, top-bar avatar); positive control on the v9 unredacted image = 1.000 | No frame ≥ 0.95. Best 0.911 at 1:35–1:37 is the round purple "SA" avatar of the SupportPilot AI app account in the portal shot (checked visually), not MF. **PASS** |
| Mouse pointer over content | Template match against the two pointers in the e2e captures; positive control on the old cursor crop = 0.999 | No frame ≥ 0.95 (best 0.856, no pointer visible). Draft shots at 1:21.5 and 1:27 checked visually. **PASS** |
| "refund has been issued. Thanks!" | Visual check of the Security shot's first frames (1:55.5, 1:56.0), where the image is least zoomed | Only an unreadable blur at the top edge. **PASS** |
| Approved reply (1:31–1:35) | Visual | Avatar blurred; comment body blurred. **PASS** |
| QR code | `cv2.QRCodeDetector` on frames at 2:45, 2:55, 3:04.5 | `https://devpost.com/software/supportpilot-ai-w4mz2d` each time. **PASS** |
| Captions | Burned in from the 59-cue SRT; seen in key frames | Positioned in the lower title-safe area; full audit in `CAPTION-REVIEW.md` |

## Not verified

- **Human listening of the voice/music mix** — owner action; not claimed.
- Real-time playback of transitions and caption timing — owner action.
- MCP: no MCP run is shown, and the video says so; this is an evidence gap, not a defect (`EVIDENCE-GAPS.md` §2).

## Integrity

- v7, v8 and v9: all 1,555 files in the pre-work baseline (`sha256sum -c`) match after the render, and no file in those folders is newer than the baseline.
- The empty transaction folder left by the stopped first render attempt (`renders/.supportpilot-v10-final.hf-transaction-oivAI1/`, containing only a 105-byte `owner.json`) no longer exists after this render. It was not deleted by hand; the HyperFrames render cleaned it up. No MP4 had been written by that attempt.
