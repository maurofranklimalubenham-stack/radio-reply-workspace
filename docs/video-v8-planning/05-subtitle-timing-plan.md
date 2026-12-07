# SupportPilot AI v8 — subtitle timing status

**Status:** The active file `hyperframes-v8/captions/v8-en-aligned.srt` still contains 85 cues aligned to the earlier narration. Revised MP3s for blocks 02 and 05 were generated on 6 December, but were not mounted or aligned in this pass. The active SRT is therefore stale for those blocks and for the downstream block offsets; do not use it as final subtitles for the revised narration.

## Revised audio windows (measured; not yet mounted)

These windows use the measured duration of each new MP3 and the five preserved blocks. Times are the planned continuous narration schedule, not timestamps already applied to the HyperFrames composition or SRT.

| Block | Start | End | Duration |
|---|---:|---:|---:|
| 01 — intro/install | 00:00.000 | 00:28.526 | 28.526 s |
| 02 — portal request (revised) | 00:28.526 | 00:57.443 | 28.918 s |
| 03 — analysis/sources | 00:57.443 | 01:51.804 | 54.361 s |
| 04 — triage/audience | 01:51.804 | 02:25.371 | 33.567 s |
| 05 — MCP/Rovo (revised) | 02:25.371 | 03:08.917 | 43.546 s |
| 06 — security/privacy | 03:08.917 | 03:52.881 | 43.964 s |
| 07 — close | 03:52.881 | 04:12.212 | 19.331 s |
| Silent QR hold | 04:12.212 | 04:24.712 | 12.500 s |

**Projected total:** voice 252.212003 s (4:12.212); preview with silent QR hold 264.712003 s (4:24.712). This is a timing estimate only; the full mix and final scene/caption timing have not been updated.

## Existing alignment method and required refresh

The earlier MP3s were aligned locally with faster-whisper-small against their earlier text. Cue times were offset by the earlier block starts. The recorded match rates — **100%, 100%, 98.33%, 97.56%, 98.55%, 100%, and 100%** — apply to the old files and old script only. No audio was uploaded to an external service for that alignment.

After the owner accepts the sound of the two new MP3s, align blocks 02 and 05 against their approved text, then rebase blocks 03–07 by the accumulated duration changes. Keep the current SRT and alignment artifacts as the untouched pre-revision reference until that later step.

This is machine alignment, not manual verification. Review every cue in playback, especially transitions between blocks and product terms: Jira, Forge, MCP, Rovo, Atlassian, and Claude. Correct punctuation, contractions, speaker pacing, line breaks, and any misheard names before publishing the SRT.

## Presentation rules

- Keep English captions separate in the SRT; the current composition does not burn them into the picture.
- Limit each cue to two readable lines and keep it off important controls, QR content, and highlighted details.
- Keep visual labels such as `ILLUSTRATION`, `MCP · NO RUN CAPTURED`, and `ROVO` distinct from spoken subtitles.
- Do not add captions for a real MCP login, approval, publication, or API result: those are not shown in this preview.
- Confirm the exact end cue and silent QR hold while watching the full 4:10.083 preview.
