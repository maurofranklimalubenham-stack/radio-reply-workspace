# Subtitle and audio alignment status

Local faster-whisper-small word timestamps are retained for the other narration blocks. The active SRT (`v8-en-aligned.srt`) and the built captions still use provisional block 05 timestamps scaled from the prior same-text recording. No narration audio was uploaded.

## Block 05 fresh alignment (2026-12-07)

The mounted block 05 MP3 (`ElevenLabs_2026-12-06T23_52_36_Frank_ivc_s50_sim81_v4.mp3`, SHA-256 `546b3a2b…78bdb5`) was word-aligned locally with the cached faster-whisper-small model. The audio was decoded with ffmpeg and nothing was uploaded.

- All 94 words match the approved transcript exactly; no word timing is estimated.
- Fresh word timings: `../assets/audio/alignment/05-mcp-rovo.fresh.json` (the provisional `05-mcp-rovo.json` is unchanged).
- Using the build's own cue grouping and overlap rules, the 16 block 05 cues (#54–#69) were compared with the active SRT. No cue start or end deviates by more than 0.2 s; the largest deviation is +0.130 s (end of #60, "The cards here are illustrative;"). Cue text is unchanged, and the neighbouring cues #53 and #70 keep their timing.
- Corrected copy: `v8-en-aligned.block05-fresh.srt`. It differs from the active SRT only in the 16 block 05 timing lines. It is not yet used by the build or the render.

Still open: human listening review of the block 05 captions against the audio and the final mix. Alignment is automatic and approximate.

Measured voice end: "00:04:12.055". The QR remains visible for a further 12.500 seconds, silently, to "00:04:24.555".
