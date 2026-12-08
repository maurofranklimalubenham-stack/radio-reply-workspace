# v12 submission checklist (8 Dec 2026)

Deadline from Devpost's message (Kenneth Milburn, 4 Dec 2026): upload a new video to YouTube and update the link on the submission form by **Tuesday 22 Dec 2026, 12:00 pm Pacific Time** (20:00 UTC).

The request: the video "should include footage that shows the Project functioning on the device for which it was built". Devpost asks for "a live screen recording of your Forge app working inside the Atlassian product(s) it integrates with". The previous video was judged to be "slides, screenshots or mockups".

Legend: [x] done and checked, [ ] open. **Owner** = only Mauro can do it.

## 1. Does v12 answer the e-mail?

- [x] **Live screen recording.** 126.8 s of the 151.8 s are footage recorded live on 8 Dec 2026 on `supportpilot-judge-test.atlassian.net`, production app 6.1.0. Only the 3.5 s title card and the 21.5 s end card are not footage.
- [x] **Inside the Atlassian products.** It shows the SupportPilot Copilot panel in the Jira Service Management issue view (IT-21, IT-20) and the JSM customer portal (Demo Customer).
- [x] **No slides, screenshots or mockups in the body of the video.** Every shot comes from the OBS recordings `13-18-22`, `14-33-22` and `14-40-35`. None comes from `2026-12-05 17-55-21.mp4`, which is on hold (`plan.json`).
- [x] **Disclosed speed-up.** The footage plays at 1.47–4.80×, with a "Footage sped up" note on every accelerated shot. The note never covers the panel, "Approved by" or a redaction.
- [x] **Length.** 2:31.8, under the 5-minute limit.
- [ ] **Owner:** watch the whole video with the final audio and confirm it does what the e-mail asks.

## 2. Content and narration

- [x] The narration was checked against the code (`NARRATION-CODE-CHECK.md`). "Every source is a link the agent can check" was cut at 54.83–57.55 s of the MP3. A Whisper transcript of the new track confirms it is gone.
- [x] Paragraph boundaries come from Whisper plus the pauses, not from word counts.
- [x] The narration makes no claim about duplicates and no "refuses to post" claim. Rovo and MCP are not mentioned, and "no data leaves Atlassian" is not said.
- [x] `SPOKEN-SCRIPT.md` holds the text sent to ElevenLabs. The old live-read draft is kept below it, marked superseded.
- [x] Subtitles in `v12.srt`: 36 cues from the script text, timed to the edit.
- [ ] **Owner:** listen to the cut at about 55 s (end of "…how relevant each one is." into "Nothing has been posted yet.").
- [ ] **Owner:** read the subtitles straight through.

## 3. Privacy (D2)

- [x] The approver account ID `[712020:…]` is pixelated in Jira (2 lines) and in the portal (1 line). "Approved by" stays legible.
- [x] The MF avatar is pixelated (top bar and comment box).
- [x] Agent-action badges are removed by inpainting. Each of the 46 detection groups was checked: all are pane badges, with no product lozenge ("Urgency", "Sentiment") among them.
- [x] **False positive fixed:** 3.5–12.0 s, the orange in the portal banner photo. This shot uses the original frames, because nothing in it needed redaction (4 frames checked).
- [x] Every-frame scan of the 4554 frames: the name, e-mail, full-name and account-ID templates (3 variants) all stay below 0.80.
- [x] **Every MF-template hit ≥ 0.80 is classified. There is no leak.**
  - 109.5 s (peak 0.853): an existing redaction, the greyed comment-box avatar.
  - 85.6–109.6 s and 88.9–90.1 s (Jira), and 99.7–109.4 s (portal): the purple **"SA" avatar of the app's own author "SupportPilot AI"**. The template matches its shape (a dark circle with two initials); it is not the MF avatar. Examples: frames 2640, 2685, 3030 and 3177.
  - 110.1–110.5 s (v12 templates, 15 frames): the grey loading-skeleton circle at (1262, 674) on IT-20.
- [x] **Artifact fixed:** at the portal → IT-20 cut (frame 3284), the ±2-frame union had carried the portal's ID box over Jira reply text for 1–2 frames. Frames 3278–3295 were re-masked from the raw footage with each frame's own detections. Checked frame by frame: the portal ID is still pixelated, and the Jira text is clean.
- [ ] Re-run the scan, QR decode, loudness and SHA-256 on the corrected file.

## 4. Technical

- [x] H.264 1920×1080 at 30 fps; AAC 48 kHz stereo.
- [x] Loudness −13.9 LUFS, true peak −1.5 dBFS. YouTube's reference is −14; v11 was −19.9 and had no stated target.
- [x] D4: the QR is static for the 21.5 s end card. It decodes to `https://devpost.com/software/supportpilot-ai-w4mz2d` in 43 of 43 checks, and its code area is 451 px. The last 12 s are silent.
- [ ] Write `RENDER-VALIDATION.md` for v12, with the final file's SHA-256.

## 5. Publishing (each step needs the owner's explicit OK)

- [ ] **Owner:** approve the v12 draft after the full review.
- [ ] **Owner:** upload to YouTube. Not done by the agent.
- [ ] **Owner, or the agent on explicit instruction:** update the video link on the Devpost submission form before 22 Dec, 12:00 PT. Do not replace earlier versions in the repo.
- [ ] **Owner:** check that the public page shows the new video.

## 6. Submission text and access (outside the video)

- [ ] The Devpost description may say the app stores no data and that no data leaves Atlassian. That is not true for the Rovo and MCP flows, so qualify it. Not yet checked on the page by this session.
- [ ] Bonus categories: v12 does not show Rovo or MCP. If the submission competes for those bonuses, decide whether the existing material (v11 Rovo screens, MCP procedure) is enough or a separate recording is needed.
- [ ] Judge access: confirm that the install link works on an independent site. The install-guide link mismatch (`w1fqgxu2aj0` vs `RewIS6fVUaw`) is unresolved.
- [ ] Uninstall the development install (v10) from the test site before judging.
- [ ] `forge/README.md` point 5 says every source is "a link to the article or request". Qualify it: only when one exists.
- [ ] Product defect, also visible in the video: "Approved by" shows the raw account ID instead of a display name, and the customer sees it.
- [ ] Individual eligibility and the rights to all material used: still to confirm (owner).
- [ ] Commit the v12 docs (`RAW-TAKE-LOG.md`, `SPOKEN-SCRIPT.md`, `NARRATION-CODE-CHECK.md`, this checklist) on `docs/video-v12-plan`, and push. Only on request. The video file and the forge changes from the other agent are handled separately.
