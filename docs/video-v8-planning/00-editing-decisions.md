# SupportPilot AI — v8 editing decisions

**Status:** The HyperFrames review preview remains unchanged. On 6 December, revised audio for blocks 02 and 05 was generated into a dated revision folder but has not been mounted in the composition. The preview, active SRT, and word alignment still use the earlier narration for those blocks. Human listening/review and any later export approval are pending. The v7 file and its source recordings remain unchanged.

## Baseline and inputs

- Visual/narrative baseline: `public/materials/video-live/exports/supportpilot_demo_v7.mp4` and its separate SRT.
- Original narration: seven ElevenLabs MP3 blocks in this planning directory; total **237.583441 s (3:57.583)**. The owner tested these original blocks individually.
- Approved revisions: new block 02 (**28.917500 s**) and block 05 (**43.546063 s**) in `narration-blocks/revisions/2026-12-06/`. The revised seven-block total is **252.212003 s (4:12.212)**; the two new files have not yet received the owner's listening approval.
- Selected music: `instrumental_arcade_esportivo_4m45.mp3`.
- Main editable composition: `docs/video-v8-planning/hyperframes-v8/index.html`.
- Scene source and timings: `hyperframes-v8/TIMELINE.json` and `STORYBOARD.md`.
- Visual review: `hyperframes-v8/review/v8-final-reviewed/`.

## Existing composition timeline (pre-revision; now stale)

The table below describes the preview currently mounted in HyperFrames. Its block 02 and block 05 voiceovers are the original files, and its later scene starts, captions, and word anchors have not been shifted to the revised audio.

| Time | Story beat | Current visual treatment |
|---|---|---|
| 00:00.000–00:28.526 | Human support problem; admin installs once; customer uses the team's portal | Short explanatory opening, then installation and portal-link context. The opening is still designed graphics. |
| 00:28.526–00:55.432 | Portal handoff and request reaches Jira | Genuine redacted portal-form footage, then a full-screen Jira request capture and the real SupportPilot panel. The footage shows form entry, not a submit action or Jira routing event. |
| 00:55.432–01:49.793 | Analysis, reasoning, sources | Full-screen genuine Jira captures for the analysis and source panel, with private text covered; brief graphics explain model/fallback, source relevance, and limitations. |
| 01:49.793–02:23.360 | Apply triage, Undo, edit draft, choose public/internal audience | Full-screen genuine Jira screenshots show Apply, Undo, audience controls, and the approved reply; a redacted portal screenshot follows. Distinct captures avoid repeating the same frame. |
| 02:23.360–02:54.289 | External MCP and Rovo | MCP remains an explicitly labelled conceptual illustration (“no run captured”). Three genuine redacted Rovo test-site captures are shown full-frame and labelled as a separate integration. |
| 02:54.289–03:38.253 | Security notice and privacy boundaries | Full-screen real Jira security notice from a separate test request, then distinct in-Jira Forge AI and external MCP data paths. |
| 03:38.253–03:57.583 | Closing narration and Devpost QR | Closing explanation resolves into a large QR card with its full Devpost URL and a note that it is not a customer support portal. |
| 03:57.583–04:10.083 | Silent QR hold | QR remains on screen for **12.5 s** after speech ends. |

The existing preview duration is **250.083441 s (4:10.083)** at 1920×1080 and 30 fps. This is no longer the projected duration for the approved narration revision.

## Approved narration revision — measured schedule, not mounted

The two replacements add **14.628562 s** of spoken audio: block 02 adds 2.011437 s and block 05 adds 12.617125 s. With the existing 12.5-second silent QR hold, the projected preview is **264.712003 s (4:24.712)**, leaving about 35.288 s below a five-minute ceiling. This is a duration estimate from MP3 metadata; visual anchors, subtitle cues, scene transitions, and the music fade still need recalculation after the owner approves listening to both files.

| Block | Proposed start | Proposed end | Duration |
|---|---:|---:|---:|
| 01 — intro/install | 00:00.000 | 00:28.526 | 28.526 s |
| 02 — portal request (revised) | 00:28.526 | 00:57.443 | 28.918 s |
| 03 — analysis/sources | 00:57.443 | 01:51.804 | 54.361 s |
| 04 — triage/audience | 01:51.804 | 02:25.371 | 33.567 s |
| 05 — MCP/Rovo (revised) | 02:25.371 | 03:08.917 | 43.546 s |
| 06 — security/privacy | 03:08.917 | 03:52.881 | 43.964 s |
| 07 — close | 03:52.881 | 04:12.212 | 19.331 s |
| Silent QR hold | 04:12.212 | 04:24.712 | 12.500 s |

New MP3s use ElevenLabs voice **Frank**, model **Eleven v4**, stability **0.50**, similarity **0.81**, and MP3 44.1 kHz output. The source MP3s and the five unchanged narration blocks were preserved. No video composition, subtitle, or export file was changed in this narration-generation pass.

## Correction after the slide-only render

The MP4 opened from the HyperFrames Renders panel was an older render (dated 5 December 2026, 21:32:54; 6:05), not the 4:10.083 composition described here. The current editable project now uses full-screen genuine Jira captures across the portal, analysis, sources, triage, reply, and security sections, plus the separate Rovo captures. The raw frame derivatives were reviewed for privacy; unsafe temporary derivatives/contact sheets were removed. The source recordings and v7 were not changed.

The official Codegeist rules require a video under five minutes and footage showing the Project functioning on its intended device. The 4:10 target fits the length requirement, and this revision now visibly shows Jira Service Management and SupportPilot screens. The final, complete playback still needs human review. Devpost currently points to the older YouTube video; this task did not update that submission.

## Changes made after visual review

- Replaced repeated full-panel views with two larger redacted close-ups: the request description and the SupportPilot analysis panel. They are crops of the safe working derivative `hyperframes-v8/assets/images/analysis-redacted.png`, not new captures or fabricated UI.
- Replaced blended cross-fades, which made two cards' text appear at once, with a smooth right-to-left push. It takes 0.50 s between shots and 0.62 s between scenes; the next opaque layer covers the previous one.
- Kept the actual portal sample footage visible during its entrance; it no longer has an invisible frame at the transition.
- Mounted the QR end card as a still image in the main timeline. It now stays fully visible throughout the complete 12.5-second silent hold.
- Increased small audience labels and shortened on-screen notes that were previously too small or too brief.
- Tied each spoken beat to the locally word-aligned narration transcript. The portal-link handoff and Devpost QR each state which link they represent.

## Evidence boundary

The available materials still do **not** contain a genuine visual recording of the external MCP OAuth connection, MCP analysis, internal proposal, Jira approval, `MCP reply published`, or Jira API response for comment 10023. The v8 preview does not reconstruct those screens. It explains the workflow in cards labelled **“Illustrative workflow — no run captured.”** Rovo evidence is not used to stand in for MCP.

The Rovo images are genuine redacted test-site captures, but they demonstrate only the separate Rovo Agent path. No Jira write or new MCP execution was performed to prepare this preview.

## Audio, subtitles, and review limits

- Voice blocks are placed consecutively, without speed changes. The owner tested the seven audio files individually.
- The chosen arcade instrumental is set to 0.1 linear gain (about −20 dB), with a 3 s fade-in and a 5 s fade-out ending with the voice. The final combined mix has **not** been auditioned by Codex or approved by the owner.
- `hyperframes-v8/captions/v8-en-aligned.srt` contains **85** locally aligned cues. Local Whisper alignment matched 97.56–100% of each block's transcript; that is an alignment aid, not human subtitle approval.
- HyperFrames check: 0 errors; 0 runtime, layout, motion, craft, contrast, or audio errors. 43/43 contrast checks pass WCAG AA. Seven lint warnings remain: six timeline-density advisories and one nested-media timing-basis advisory. The portal time is intentionally local to its scene.

## Review before any export

Watch the entire preview in HyperFrames Studio at full size. Check narration-to-screen meaning, transitions, text and QR readability, subtitles, and the music/voice balance on headphones and ordinary speakers. A passing structural check cannot establish that the mixed music sounds right. No MP4 was exported and nothing was uploaded.
