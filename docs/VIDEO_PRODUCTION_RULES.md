# SupportPilot video production rules

These are persistent project instructions for any agent working on the demo video. Read them before using video tools or changing narration, media, captions, or exports. Conversation history is not the source of truth; check the current files listed below every time.

## Source of truth

Before acting, read:

- `docs/video-v8-planning/00-editing-decisions.md` for the current edit status and timeline.
- `docs/video-v8-planning/03-narration-en.md` and `07-elevenlabs-narration-v8-en.txt` for approved/proposed narration.
- `docs/video-v8-planning/01-mcp-evidence-inventory.md`, `02-missing-captures.md`, and `06-mcp-recording-procedure.md` for MCP evidence and recording boundaries.
- `docs/video-v8-planning/04-privacy-checklist.md` and `05-subtitle-timing-plan.md` before final picture, audio, or captions.

The v8 editing document is a planning draft, not approval to edit or export. Follow its current status and any newer explicit user decision; do not treat a timeline, script, recording, or this guide as authorization for an external action.

## Approval, evidence, and active hold

- Do not overwrite or alter source recordings, prior exports, or their subtitle files. Make a separate working copy and a new version for approved edits.
- Do not export, upload, publish, submit, or share a video without explicit approval for that action.
- Do not create Jira issues, comments, approvals, or other Jira state for a recording. Obtain separate explicit approval before any Jira write. If a tool reports a request is processing or its outcome is uncertain, stop and verify read-only; do not retry an analysis, approval, or publication to recreate evidence.
- Show only genuine captured application states. Never fabricate or reconstruct OAuth, MCP, Jira approval, API, or success screens. Keep the external MCP client, Jira UI, and Jira API evidence distinct and label each accurately. Rovo is a separate integration from an external MCP client.
- Treat the recording `2026-12-05 17-55-21.mp4` as **on hold**: the MCP flow was stopped when “MCP reply is being processed” and “Analysing this request” appeared together. Analysis was not repeated, no approval was requested, and nothing was published. Review the complete recording before any public use; do not imply that the ambiguous state is a successful publication.
- Keep known evidence gaps visible. In particular, textual history is not a substitute for a saved visual capture, and a capture from a different workflow is not evidence for the MCP flow.

## Privacy and truthful claims

- Use synthetic test content. Before recording and before release, inspect the entire video—including crops, transitions, and audio—for personal data, credentials, tokens, approval IDs, request details, unrelated tabs, notifications, and accidental leaks. Redact what is not necessary. Never expose `.env` contents or secrets.
- Do not claim that customer/request data stays within Atlassian when it is returned to an external MCP client; describe that separate data path accurately.
- Distinguish public replies from internal notes. Attribute `public: false` to a Jira API visibility check, not to an MCP-client result or Jira UI. Do not imply that an internal note reached the customer.
- Identify illustrative graphics as illustrations. The portal-link handoff is not a SupportPilot feature; the Devpost QR is a project link, not a customer portal.
- Keep narration, interface, and labels consistent with what the genuine footage proves. Do not use a screenshot from another test as proof of the current run.

## Narration, captions, and media

- Preserve the approved dialogue and its meaning. For ElevenLabs voice-tagging tasks, add only relevant bracketed voice-delivery or non-verbal audio tags; tags describe the voice, not music or sound effects. Do not introduce sensitive topics or emotions that change the dialogue's intent. Punctuation or capitalization for emphasis must preserve the original meaning.
- Align captions to the final voice track and actual picture. Scene-level estimates are not frame-accurate timings; do not split speech unnaturally or speed up narration to meet a target duration.
- Keep the working submission in English, with English captions or translations for any non-English material. The Codegeist demonstration must be under five minutes, publicly accessible on YouTube when submitted, and show the project functioning on its intended device. Use only material the entrant is authorized to publish, including music, images, footage, and marks.
- For the current v8 proposal, its plan lists a 3:58 target, 1920×1080 at 30 fps, a separate SRT, and a legible Devpost QR hold. These are planning values, not approval; confirm them against the latest approved plan before export.

## Reusable checks

Before an edit: confirm the applicable plan is approved, source media is genuine, and required captures exist.

Before export: review the complete video and final audio, verify captions against both, check privacy frame by frame, confirm claims match the footage, and verify duration and QR destination.

Before release: get explicit publication approval and check the current Codegeist submission requirements in the official rules.
