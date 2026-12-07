# SupportPilot AI v10 — review composition

Local, editable HyperFrames project (1920×1080, 30 fps, 3:05.759). The owner-approved export is `renders/supportpilot-v10-2026-12-07.mp4` (SHA-256 `3db75ba3…7e64b`); measurements and checks are in `../RENDER-REPORT.md`. Nothing has been uploaded or published. An earlier export attempt on 2026-12-07 was stopped before any MP4 was written; its empty transaction folder was removed by the later render.

- Rebuild: `python tools/build_v10.py`, then `npx --yes hyperframes@0.10.15 check`.
- Preview: `npx --yes hyperframes@0.10.15 preview`.
- Plan, script, asset map, evidence gaps and caption review: `../PLAN.md`, `../SCRIPT.md`, `../ASSET-MAP.md`, `../EVIDENCE-GAPS.md` and `../CAPTION-REVIEW.md`.
- Captions: `captions/v10-en-aligned.srt` (59 cues; see `../CAPTION-REVIEW.md` for why the earlier count was 63).
- Outstanding: human listening of the full mix and playback review of captions and transitions.
