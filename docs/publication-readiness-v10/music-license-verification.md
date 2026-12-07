# Music origin — v10

Status: **Origin documented — user-generated (owner's statement, 2026-12-07).** One detail is still open: the name of the generation tool and the terms or plan it was made under (see "Open question").

## Owner's statement

On 2026-12-07 the owner stated, in the work session: "A música do vídeo é de minha autoria: fui eu que a gerei." ("The music in the video is my own work: I generated it.")

The track is therefore recorded as **user-generated**, not as third-party library or commercial music. It is not to be replaced or removed, and no replacement was searched for.

## The track (unchanged, preserved)

| Field | Value |
|---|---|
| File | `instrumental_arcade_esportivo_4m45.mp3` |
| Original | `docs/video-v8-planning/instrumental_arcade_esportivo_4m45.mp3` (untouched) |
| v10 copy | `docs/video-v8-planning/v10/hyperframes-v10/assets/audio/instrumental_arcade_esportivo_4m45.mp3` |
| SHA-256 | `15d0f129ec6f9ebb6adb01b742c85f649d872795ce81e6bcd6070284e6fb48ff` (original and v10 copy identical, re-checked 2026-12-07) |
| Format | MP3, 44.1 kHz stereo, 192 kb/s, exactly 285.000 s (4:45) |
| Embedded tags | only `encoder=Lavf62.12.103` (FFmpeg). No title, artist or tool tag. |
| File date | 2026-12-05 19:49 UTC |
| Use in v10 | `music-arcade` element in `index.html`: 0.1 gain (about −20 dB), starts at 0:00, 3 s fade-in, 5 s fade-out ending with the last word (2:53.26) |

## Present in the final render (checked 2026-12-07)

Render `v10/hyperframes-v10/renders/supportpilot-v10-2026-12-07.mp4` (SHA-256 `3db75ba3…e64b`, unchanged):

- The render's audio, from 0:05 to 2:45, matches the track at zero offset: normalised cross-correlation 0.267. With the track shifted 3, 11 or 17 s, it is 0.003 or less. Every 10-second window in that range shows a match (0.11–0.33).
- After 2:54 the audio is silent (RMS 0.0), as the fade-out intends.
- The method is a local ffmpeg decode to 8 kHz mono plus a numpy correlation. Nothing was uploaded.

## What the local records show

- The repository holds no generator project, prompt, receipt or terms file for this track. Earlier searches, kept from the first version of this file, covered file names, service names and git history.
- The production brief asked for an original instrumental with no copyrighted music (`new-video-plan.md:20`, `script.md:9`). This is consistent with the owner's statement.
- These records neither prove nor contradict the statement. The statement is the source of the origin. No licence document was invented.

## Open question (one detail for the owner)

**Which tool generated the track, and under which plan or terms?** For example: the service name and whether it was a free or paid plan.

Why it matters: some music generators keep the rights to tracks made on a free plan, or limit commercial or promotional use, or Content ID registration. Knowing the tool lets the YouTube "Music:" line and any Content ID dispute be answered accurately. Until it is answered, the YouTube description should say the music is original and owner-generated, without naming a tool.

## History

The first version of this file (earlier on 2026-12-07) marked the track BLOCKED as "unknown origin". It listed options to prove rights, remove the music, or replace it. That was written before the owner's statement and is superseded: the track stays as it is.
