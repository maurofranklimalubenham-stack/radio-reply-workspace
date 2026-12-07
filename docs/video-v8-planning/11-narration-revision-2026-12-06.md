# SupportPilot AI v8 — narration revision record

**Date:** 6 December 2026

**Scope:** regenerate only approved narration blocks 02 and 05; preserve the five other blocks and the existing composition.

## Result

Both approved texts were generated once through the authenticated ElevenLabs Text to Speech interface using the existing Frank voice clone. The text input contained narration only; no bracketed voice-direction or emotional audio tags were included.

| Block | Approved text source | New MP3 asset | Duration | Format |
|---|---|---|---:|---|
| 02 — portal request | `narration-blocks/02-portal-request.txt` | `narration-blocks/revisions/2026-12-06/02-portal-request_ElevenLabs_2026-12-06T21_24_59_Frank_ivc_s50_sim81_v4.mp3` | 28.917500 s | MP3, mono, 44.1 kHz |
| 05 — MCP/Rovo | `narration-blocks/05-mcp-rovo.txt` | `narration-blocks/revisions/2026-12-06/05-mcp-rovo_ElevenLabs_2026-12-06T21_26_41_Frank_ivc_s50_sim81_v4.mp3` | 43.546063 s | MP3, mono, 44.1 kHz |

Settings shown in the ElevenLabs interface: voice **Frank**, model **Eleven v4**, stability **0.50**, similarity **0.81**, MP3 output at 44.1 kHz / 128 kbps. The generated assets were downloaded and copied into the dated revision folder without replacing the original files.

## Timing impact

- Original total voice duration: **237.583441 s (3:57.583)**.
- Revised total voice duration: **252.212003 s (4:12.212)**.
- Increase: **14.628562 s**.
- With the planned 12.5-second silent QR hold: **264.712003 s (4:24.712)**, about 35.288 seconds below five minutes.

The estimated block windows are recorded in `00-editing-decisions.md`, `05-subtitle-timing-plan.md`, and `10-audio-first-montage-plan.md`. They are not yet applied to the composition.

## Preserved and pending

- The original seven MP3 files remain in the planning directory; blocks 01, 03, 04, 06, and 07 were not regenerated or replaced.
- The current HyperFrames composition, active SRT, and word-alignment files remain unchanged and still use the earlier block 02 and 05 audio. Treat the preview and subtitles as stale for the revised script.
- MP3 metadata was checked with `ffprobe`. The new files decode as mono 44.1 kHz MP3. The owner still needs to listen to both revisions and approve their sound.
- After listening approval, locally realign blocks 02 and 05 to the approved text, rebase the later subtitle cues and scene anchors, and update the music fade. That work is outside this generation pass.
- The initial API request was rejected for missing permissions; generation then succeeded in the signed-in web interface. No credential value was printed or written to project files.
- No Jira write, MCP execution, code/configuration change, composition edit, render/export, or publication was performed.
