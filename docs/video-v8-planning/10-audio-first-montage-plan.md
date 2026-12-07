# SupportPilot AI v8 — audio-first montage status

**Status:** The existing audio-led HyperFrames preview is built, but it still mounts the earlier block 02 and block 05 audio. Two approved replacement MP3s have been generated in a dated revisions folder; they are not mounted. This is not an exported or publishable video. The v7 MP4 and original recordings are untouched.

## Measured timeline

The schedule below is recalculated from the measured revised block 02 and 05 MP3s plus the five preserved blocks. It is a proposed remount schedule, not a description of the current preview. Scene changes follow block boundaries; individual cards and captures must be re-anchored to fresh word timings after the owner approves the new audio.

| Block | Voice begins | Voice ends | Duration | Picture content |
|---|---:|---:|---:|---|
| 01 — intro and install | 00:00.000 | 00:28.526 | 28.526 s | Human problem, request-description close-up, team install, distinction between admin install link and customer portal link. |
| 02 — portal request (revised) | 00:28.526 | 00:57.443 | 28.918 s | Team handoff illustration, sample portal form, explicit note that submission is not shown, routing explanation and Jira request view. |
| 03 — analysis and sources | 00:57.443 | 01:51.804 | 54.361 s | Copilot analysis, configured model and fallback, similar resolved request, 95% relevance, source filtering and agent review. |
| 04 — triage and audience | 01:51.804 | 02:25.371 | 33.567 s | Apply triage and Undo, editable draft, internal/public distinction, public-reply example. |
| 05 — MCP and Rovo (revised) | 02:25.371 | 03:08.917 | 43.546 s | MCP is explicitly described as intended/illustrative with no execution shown; genuine redacted Rovo captures illustrate its distinct two-step flow. |
| 06 — security and privacy | 03:08.917 | 03:52.881 | 43.964 s | Security notice, moderation path, in-Jira processing, external-client boundary, temporary approval metadata. |
| 07 — close | 03:52.881 | 04:12.212 | 19.331 s | Closing summary and Devpost QR. |
| Silent QR hold | 04:12.212 | 04:24.712 | 12.500 s | QR and full URL stay unobstructed; no narration or music. |

Total revised voice: **252.212003 s (4:12.212)**. Projected preview: **264.712003 s (4:24.712)** with the same 12.5-second QR hold. This remains below five minutes, with about 35.288 s of headroom. The current composition still has its old total of 4:10.083 until separately approved and remounted.

## Picture timing and movement

- In the existing preview, 44 visual beats and 85 English caption cues align to the old narration. Those word anchors and captions do not yet align to the revised blocks 02 and 05 or the shifted starts of later blocks.
- Transitions use an opaque horizontal push: 0.50 s within scenes and 0.62 s between scenes. These use the existing 0.55 s and 0.68 s overlap windows and do not change speech timing.
- Each full-screen editorial card has slow, restrained movement. The two redacted screenshot crops add detail without repeating the full Jira panel at every beat.
- The real sample portal footage begins at scene-local 8.12 s within block 02 and remains within its safe six-second source range. It shows the form, not a submission click; the route to the queue is labelled as an editorial explanation.
- A separate image layer holds the Devpost QR from 03:46.653 through 04:10.083. It covers the final 11 seconds of speech and remains for 12.5 seconds after speech ends.

## Music and voice

- Selected track: `instrumental_arcade_esportivo_4m45.mp3`.
- Starting gain: 0.1 linear (about −20 dB), not an approved final loudness.
- Fade-in: 3 seconds. Fade-out: 5 seconds, ending at the voice end (**03:57.583**).
- The last 12.5 seconds with the QR are silent.
- The five preserved voice files were tested individually by the owner. The new block 02 and 05 MP3s decode as mono 44.1 kHz MP3 and have been measured, but still need the owner's listening review. The current combined music/voice mix uses the old audio and has not been listened to end-to-end. Recheck speech clarity, music level, transitions, and the music ending after a later remount.

## Captions

Existing output: `hyperframes-v8/captions/v8-en-aligned.srt`; it is stale for the revised narration and remains untouched until listening approval and fresh local alignment.

The cues were aligned locally using faster-whisper-small word timestamps against the exact narration blocks. Per-block transcript match rates are 100%, 100%, 98.33%, 97.56%, 98.55%, 100%, and 100%. The alignment is machine-generated and still needs a human watch-through, especially at joins and product terms. Older estimated-caption files are not mounted in the main composition.

## Evidence and privacy boundary

- The MCP route is a transparent illustration marked **“no run captured.”** It is not a recording of OAuth or publication.
- The Rovo screenshots show a separate Rovo Agent workflow on a test site.
- Jira captures in this composition are redacted working derivatives; never replace them with raw browser screenshots that expose account or issue metadata.
- The portal screen is a genuine sample form video, but it does not show the form being submitted.
- The QR opens the SupportPilot AI Devpost project page, not a customer's support portal.
- No Jira write, MCP execution, code change, installation change, upload, or export was part of this montage pass.

## Validation record

The current `npm run check` with HyperFrames 0.10.15 passes with 0 errors. Runtime, layout, motion, craft, contrast, and audio checks report 0 errors; contrast is 43/43. Seven lint advisories remain: six about dense scene timelines and one about the intentionally scene-local portal-video start time. The visual review set is in `hyperframes-v8/review/v8-final-reviewed/`.

Structural validation is not a substitute for listening, subtitle review, or owner approval. This remains a preview; do not publish it as v8.
