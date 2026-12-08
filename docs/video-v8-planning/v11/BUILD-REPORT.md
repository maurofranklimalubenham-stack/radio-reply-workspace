# v11 build report — 2026-12-07

**Status:** built and previewed, **not rendered**. Preview: http://localhost:3004/#project/hyperframes-v11 (background preview; stop with `npx --yes hyperframes@0.10.15 preview --stop` in `hyperframes-v11/`). Render only on the owner's separate approval, to a new file name (proposed `renders/supportpilot-v11-2026-12-07.mp4`). Nothing uploaded, published or committed.

## What was built

`hyperframes-v11/` (new folder; v7–v10b, their renders, audio and evidence untouched; source recordings read only).

- `tools/cut_clips.py` — cuts 15 working clips from recordings A (`2026-12-03 17-18-08.mp4`, IT-17) and B (`2026-12-03 16-07-00.mp4`, IT-11, muted): trim → privacy crop → burned-in "NAME"/"EMAIL HIDDEN" tags → fit on a light stage. Manifest: `assets/video/CLIPS.json`.
- `tools/align_new_lines.py` — pause-anchored word timings for N1/N2 (silencedetect −35 dB / 0.18 s; words = approved text, **not ASR-verified**).
- `tools/build_v11.py` — narration placement, 9 scene compositions, captions (52 cues, `captions/v11-en-aligned.srt`), `TIMELINE.json`.
- N1/N2 copied unmodified as `assets/audio/n1-portal.mp3` / `n2-jira.mp3` (SHA-256 prefixes match: `8392eea4…`, `0d8603f6…`).

## Timeline as built (vs approved V11-TIMELINE.md)

Total **2:51.0** (approved plan: 2:48.1). Voice ends **2:38.0**, then 1 s + **12 s silent QR hold** (QR on screen from 2:26.7, static after 2:27.3). The +2.9 s comes from the breathing gaps between narration segments (0.3–0.6 s each, 1.6 s before the internal-note beat) — no sentence was cut or sped up.

| Scene | Time | Picture | Narration |
|---|---|---|---|
| Portal | 0:00–0:08.8 | A 5:16–5:19 form typing (email tagged) → A 5:41 submitted toast | 01 s1 · N1 (vol 0.74) |
| Into Jira + analysis | 0:08.4–0:39.4 | A 6:02 IT-17 opens → 6:17 "Analysing…" → 6:26 results (name tagged) · Analysis-mode line during "configured model is Claude Haiku" | N2 (vol 0.71) · 01 s3 · 03 s1–s3 |
| Why this draft | 0:39.4–1:00.4 | A 6:51–7:12 Why this draft, IT-13 · 95% relevance, sources line | 03 s5–s6, s9 |
| Triage and undo | 1:00.4–1:14.7 | A 7:10 Apply triage → "Priority set to High…" → A 7:27 Undo → "Triage undone…" | 04 s1–s3 |
| Public reply | 1:14.7–1:36.0 | A 8:15–8:31 buttons → Approve → reply in Activity ("Hi NAME") → portal shows the reply | 04 s4–s7 |
| Internal note | 1:35.6–1:49.9 | IT-16 draft actions → split screen: agent view (note, marked internal) / portal (Activity empty) | 04b (vol 0.776) |
| Injection | 1:49.5–2:00.3 | B 0:04 injected description → B 0:38 Security notice | 06 s1–s2 |
| Rovo | 1:59.9–2:18.8 | Rovo step 1 → step 2 → success (existing redacted captures) | 05 s5–s6 |
| Close + QR | 2:18.4–2:51.0 | A 13:32 panel at rest (name tagged) → same frame held with the QR panel | 07 s1–s4 |

Crossfades (0.4 s) only where the source changes; hard cuts within a recording. Punch-ins kept to ≤ 1.07 (larger ones cut the edges of the wide UI crops). Music: the existing owner-generated instrumental, gain 0.1, fade-in 3 s, fade-out 5 s ending with the voice.

## Privacy pass (D2)

- Every cut clip sampled at 2 fps into contact sheets and read; full-res zooms of every tag.
- **Found and fixed:** the triage clips briefly showed the customer's first name while the panel reloaded after Apply triage (1.6 s) and after Undo (1.4 s). Per-frame region diff gave the exact windows; time-windowed NAME tags now cover frames 96–149 and 62–104 (name present in 97–149 and 63–104).
- **Found and fixed:** the "Hi [test customer]," tags in the posted reply and the portal reply left one letter visible; widened and re-checked at full resolution.
- Excluded by framing: test email row ("raised this"), Reporter/Details column, sidebar, MF avatars, "Approved by @…", address bar, A 4:40–5:10.
- Snapshots of every beat (32 frames) reviewed; no names, emails, avatars or account identifiers seen. A frame-by-frame scan of the **rendered** file is still required after rendering.

## QR (D4)

Decoded from preview snapshots at 2:27.5, 2:38, 2:45 and 2:50.9 → `https://devpost.com/software/supportpilot-ai-w4mz2d`; code area 423 px wide (≥ 420). Static from 2:27.3 to the end.

## Check

`npx --yes hyperframes@0.10.15 check`: **passed, 0 errors**. Warnings kept on purpose: evidence tags and QR small print are 22–24 px (below the 28 px phone floor; they are corner provenance tags, as planned); `nested_media_start_basis_ambiguous` (scene-local timing is intended); `dead_stretch` on the QR hold is marked `data-hold`.

## Not verified

- No human listening (N1/N2 words, joins, music balance).
- N1/N2 timing is pause-anchored, not speech-recognised.
- No render yet, so no decode, loudness or rendered-frame privacy scan.
