# Revised v8 preview review

## Automated check

HyperFrames **0.10.15** full check: **PASS**.

- Lint: 0 errors, 7 advisory warnings. Six are scene timeline-density notices; one flags the portal video’s nonzero, composition-local `data-start` as potentially ambiguous. The start is intentional.
- Runtime: 0 errors.
- Layout: 0 errors; 18 informational overlap notices during scene transitions.
- Contrast: 33/33 checks pass.
- Craft: 0 errors and 0 warnings over 600 samples.
- Audio: 0 errors.
- Timeline: **4:24.712**, including 12.5 seconds of silent QR hold.

The automated motion assertion suite is not enabled for this project; the CLI reported no motion errors. The check excluded two unmounted auxiliary composition files, which are not part of the main timeline.

## Visual spot review

Captured and inspected frames at 00:30, 00:34, 00:39, 00:44, 00:50, 00:54.5, 02:27.7, 02:34, 02:41, 02:50, 02:58, 03:05, 03:12, and 04:24.462. The portal form appears while the narration states that submission is not shown; the next Jira routing graphic is labelled as an editorial explanation. The real Jira request and SupportPilot panel appear next. The MCP cards remain marked “Illustrative workflow · no run captured”; the redacted Rovo captures appear only during the Rovo explanation. The QR remains legible at the end.

Frame captures and contact sheets are saved under `.hyperframes/artifacts/snapshots/d34d3e33-43c7-4f0c-be39-10d38bcc6b1a/`.

## Human review still required

- Play the whole revised preview and confirm that speech, visual beats, captions, and transitions feel synchronized.
- Listen to the combined voice/music mix at normal listening levels. The owner approved the two new clips individually; the full composed mix has not been auditioned.
- Check caption punctuation, small screen text, and QR scanability at full size. Captions are machine-aligned, not human-approved.

## Production boundary

This is a review composition, not the final master. A review render exists at `renders/hyperframes-v8-revised_2026-12-06_22-06-36.mp4` (264.733 seconds; H.264, 1920×1080, 30 fps; AAC stereo 48 kHz). Its measured integrated loudness is −19.9 LUFS and true peak is −2.4 dBFS. The render has not been uploaded or published. No Jira action was performed, and no source recording, v7 asset, or original v8 composition was modified.

The review render's audio and duration measurements were independently checked with FFprobe and FFmpeg. The full mix still needs a human listening review.
