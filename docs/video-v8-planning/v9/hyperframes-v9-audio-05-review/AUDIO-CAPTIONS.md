# Audio and captions — v9 audio 05 review copy

- Seven narration blocks run from 00:00.000 to 00:04:12.055 (252.055315 s).
- Blocks 02 and 05 use revised narration; block 05 uses `../ElevenLabs_2026-12-06T23_52_36_Frank_ivc_s50_sim81_v4.mp3`.
- Blocks 01, 03, 04, 06, and 07 retain their current audio. The instrumental and mix levels are unchanged.
- The QR card remains alone and silent for 12.5 seconds, through 00:04:24.555.

## Subtitle status

The active SRT was regenerated from the current narration text. Other blocks use their existing local word alignments. Block 05 uses provisional word timestamps proportionally scaled from the prior same-text recording because fresh local ASR alignment was unavailable. No narration was uploaded. The block 05 captions require human playback review before publication.

The combined voice/music mix also still needs a complete listening review.

## Render check

- Local review render: `renders/hyperframes-v9-audio-05-review_2026-12-07_00-49-14.mp4`.
- Measured duration: 264.566667 s (4:24.567); H.264 1920×1080 at 30 fps; AAC stereo at 48 kHz.
- Measured loudness: −19.8 LUFS integrated; true peak −2.3 dBFS.
- Silence detection at −60 dB found approximately 12.625 s at the end.
- The replacement block 05 MP3 is mounted in the composition (source and mounted file SHA-256 match). Its decoded PCM differs from the corresponding interval of the preceding MP4.
- This confirms that the render contains the replacement audio; it does not verify word-level caption synchronization or subjective mix quality.
