# v10 caption and audio review

Active v10 captions: `hyperframes-v10/captions/v10-en-aligned.srt`, **59 cues** (rev. 2, 2026-12-07), also burned into the preview by `compositions/captions-en-aligned.html`. The v9 SRT is unchanged; `captions/reference-v9-block05-fresh.srt` is a reference copy only.

## Rev. 2 audit — why 59, not 63 (2026-12-07)

The earlier figure of 63 was correct for the earlier grouping. The cue count changed because cues were regrouped, not because speech was dropped or added:
- 63 cues = the v8 builder's phrase grouping (`build_v8.caption_phrases`). Regenerated from the current narration segments, it still gives 63.
- 59 cues = the v10 clause grouping (`build_v10.caption_cues`): up to 10 words and 58 characters per cue, a cue closes at `. ! ? ; :`, short clause openers merge into the next cue, and a cue never ends on a function word ("the", "to", "when", "may", "up", "for", "and"…). This removed splits such as "expired records may remain for up / to 48 hours", "SupportPilot brings a customer request and / useful context" and orphan cues such as "then,", and kept hyphenated terms ("test-site", "knowledge-base", "request-derived") whole.

Automated audit (script run on the built project, `caption_audit.py` in the session scratchpad):

| Check | Result |
|---|---|
| Words in the 63-cue grouping = words in the 59 SRT cues = words of the narration segments actually placed | identical, 385 words — PASS |
| Aligned spoken words whose midpoint falls outside every cue (speech without a caption) | 0 — PASS |
| Cues containing no spoken word (caption without speech) | 0 — PASS |
| Overlaps | 0 — PASS |
| Cue duration | 1.43–3.90 s (no cue under 1.4 s; the earlier 0.48 s "token." cue no longer exists) — PASS |
| Longest cue | 58 characters, one line — PASS |
| Reading rate | max 19.6 characters/s; 12 cues above 17 cps (fast narration, not a timing error) — review in playback |
| Gaps over 1 s between consecutive cues | none — PASS |
| First cue 0.000 s; last cue ends 2:52.963, after the last word (2:52.908) and before voice end | PASS |
| Terminology: Jira, Jira Service Management, Forge, MCP, Rovo, Atlassian, Claude Haiku 5.5, SupportPilot match the approved text spelling | PASS |

## Rev. 2 audio measurements (in-memory mix of the exact `index.html` audio settings; no file written, no MP4)

| Measure | Result |
|---|---|
| Full mix | −22.8 LUFS integrated, true peak −4.9 dBFS, LRA 2.9 LU |
| Voice only / music only | −23.0 LUFS / −33.1 LUFS (music ≈10 LU under the voice) |
| Voice track length | 173.259 s; then 12.5 s of intended silence over the QR card |
| The 9 interior voice joins (±60 ms) | −70 to −95 dB RMS; largest sample step 0.0001 — no click |
| Sample steps > 0.25 anywhere in the voice track | 0 |
| Pauses over 1 s inside the narration (< −50 dB) | none |
| Music | fades in over 3 s, fades out over 5 s ending with the last word (2:53.259) |

These are measurements, not listening. **The mix is not approved until the owner listens to it.**

## Earlier review (before rev. 2, kept for history)


## Block 05 alignment

- Source: `v9/ElevenLabs_2026-12-06T23_52_36_Frank_ivc_s50_sim81_v4.mp3`. Measured 43.389375 s; SHA-256 `546b3a2b1300755b583454255b5da056f49ff2139f4af4faf00173602b78bdb5`. The stale 43.546 s figure is not used.
- Aligned locally with the cached faster-whisper-small model on 2026-12-07. The audio was decoded locally with ffmpeg; nothing was uploaded. **94/94 words matched the approved text; none were estimated.**
- Against the provisional v9 block 05 cues, the largest boundary difference was 0.130 s; none exceeded 0.2 s.
- In v10 only sentences 5–6 (Rovo) are used. Their 8 cues match the fresh reference SRT within 0.001 s at both start and end, with identical text, after removing the constant timeline offset.

## Cue boundary checks (automated)

| Check | Result |
|---|---|
| Cues build from the approved text and the word alignments; every block matches its text (match rates: 01–02, 05–07: 100%; 03: 98.33%; 04: 97.56%) | PASS |
| Cues are built per narration segment, so no cue spans an audio cut. Three cues start 25 ms before their segment, inside the pause; this is the builder's normal lead-in. | PASS |
| Overlapping cues | 0 — PASS |
| Longest cue: 56 characters, one line on screen | PASS |
| Shortest cue: 0.48 s ("token.", end of the Rovo sentence) | Flag for playback review |
| First cue 0.000 s; last cue ends 2:52.963, before voice end 2:53.259; no cue during the silent QR hold | PASS |
| Captions stay inside the lower title-safe area and clear of the QR (checked in still frames) | PASS (stills only) |

## Audio checks (automated, not listening)

- Voice is placed as 10 trims of the unchanged MP3s, with no speed change.
- Level within ±60 ms of each interior cut: −61 to −90 dB RMS, so every cut falls in silence.
- A local scratch mix of exactly the v10 settings (not an export, not saved in the project) measured: voice alone −23.0 LUFS integrated; music bed alone (0.1 gain) −33.1 LUFS, about 10 LU under the voice; combined −22.8 LUFS, true peak −4.9 dBFS. Loudness may differ in a HyperFrames render; v9's render measured −19.8 LUFS.

## Not verified — human listening still required

- **No one has listened to the v10 voice/music mix, including this agent.** Synchronization is machine-aligned, not verified by playback.
- Listen at each join, especially:
  - 0:08.88: block 01 → block 02 take;
  - 0:12.93: back to block 01;
  - 0:37.29: the fallback sentence removed;
  - 1:37.61: the MCP sentences removed;
  - 2:11.29: the "Inside Jira" sentence removed.
  Check tone, breath and room tone between takes.
- Watch every cue against picture and audio, especially product terms: Jira, Forge, MCP, Rovo, Atlassian, Claude Haiku 5.5.
- Confirm that the music sits under the voice on headphones and on ordinary speakers.
