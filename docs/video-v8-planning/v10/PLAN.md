# SupportPilot AI — v10 review cut: plan

**Status:** local review composition only. Nothing was exported, uploaded, shared or published. No Jira write, MCP call or application change was made. v7, v9, source recordings, source narration and every active subtitle file are unchanged. Nothing is staged or committed.

## Gate result first

- **Readable AI draft — RESOLVED on 2026-12-07** from two genuine e2e captures of IT-17 (4 Dec run), cropped to the draft area with the reporter's first name covered; the first crop's mouse pointer was removed by switching to capture 02 (see `ASSET-MAP.md`, `EVIDENCE-GAPS.md` §1). *Earlier status, kept for history:* **BLOCKED (capture required).** No genuine capture shows a readable draft that is safe to publish (see `EVIDENCE-GAPS.md`). v10 therefore shows the draft only as a redacted editor area in the audience-control capture. It does not fake, unblur or mock up a draft. This gap does not stop the rest of the demonstration: request, analysis, "Why this draft", Apply/Undo, audience choice, approval, the portal result, the Security notice and Rovo are all genuine captures.
- **External MCP — omitted from the demonstration.** No genuine MCP capture exists. v10 drops the four spoken MCP sentences of block 05 and the illustrative MCP cards. MCP is mentioned only in the privacy section, as a data-path explanation whose card says "This video does not demonstrate an external MCP run."

## Story (3:05.759 total)

| Time | Section | What the viewer sees |
|---|---|---|
| 0:00–0:37 | A real request in Jira | Genuine Jira request from frame 0 → request close-up → SupportPilot panel → analysis close-up (intent, urgency, sentiment; summary redacted) → in-Jira architecture card |
| 0:37–1:04 | Why this draft | Genuine "Why this draft" capture with its past-request source and 95% relevance → source-type and cross-request caution cards |
| 1:04–1:38 | Triage, Undo and audience | Apply triage close-up → Apply result → Undo result → readable draft (opening lines) → rest of draft with the two audience buttons → approved reply → customer portal result (newly redacted) |
| 1:38–1:55 | Rovo, separate integration | Three genuine redacted Rovo test-site captures, labelled as a separate integration |
| 1:55–2:34 | Security and privacy | Genuine Security notice (request text, including the "refund" line of the injected instruction, blurred) → manual-review card → external-MCP data-path card ("no MCP run shown") → retention card |
| 2:34–3:06 | Try SupportPilot | Two closing cards → Devpost QR from 2:42.328 to the end (23.4 s on screen; the last 12.5 s are silent) |

Changes from v9:
- The install preamble and the portal-handoff/routing section are cut. The portal-form footage only showed form entry, so v10 makes no submission or routing claim.
- MCP is out of the demonstration.
- Three decorative cards that repeated the narration are gone.
- The opening shows real Jira at 0:00.

## Cut strategy

- The approved v9 MP3s are reused **as-is**: no regeneration, re-voicing, speed change or pitch change. The edit keeps **whole sentences only** (`SCRIPT.md`).
- Each cut sits at the midpoint of a measured pause of at least 0.4 s; the builder refuses anything shorter. Audio level within 60 ms of each interior cut measures −61 to −90 dB RMS. The 30 ms edge fades fall in silence.
- Sentence order changes in one place: block 02's "The agent opens SupportPilot Copilot from the app icon" is placed between block 01's second and third sentences.
- The cut came in at 2:53.259 of voice plus the 12.5 s silent QR hold, inside the 3:00–3:20 target. No new narration script is needed.

## Source paths

- Narration: `docs/video-v8-planning/v9/hyperframes-v9-audio-05-review/assets/audio/0*.mp3`, copied byte-for-byte into `hyperframes-v10/assets/audio/`. Block 05 is `docs/video-v8-planning/v9/ElevenLabs_2026-12-06T23_52_36_Frank_ivc_s50_sim81_v4.mp3` (SHA-256 `546b3a2b…78bdb5`, 43.389375 s).
- Word alignment: the v9 local alignments for blocks 01–04 and 06–07. Block 05 uses `05-mcp-rovo.fresh.json`, copied as `hyperframes-v10/assets/audio/alignment/05-mcp-rovo.json`.
- Music: `instrumental_arcade_esportivo_4m45.mp3`, the same file and settings as v9 (0.1 gain, 3 s fade-in, 5 s fade-out at voice end).
- Pictures: the v9 redacted derivatives listed in `ASSET-MAP.md`, plus two new v10-only redactions made from v9 derivatives.

## Composition

- `hyperframes-v10/` is the editable HyperFrames project.
- `tools/build_v10.py` regenerates `index.html`, `compositions/*.html`, `captions/v10-en-aligned.srt`, `TIMELINE.json` and `STORYBOARD.md`.
- It imports helpers from `tools/build_v8.py`, a v10-local copy of the v9 builder. Two changes were made to that copy: the slow push-in runs for the whole shot, and live captures allow the push-transition overlap.

Preview locally with `npx --yes hyperframes@0.10.15 preview` in `hyperframes-v10/`. Do not render or export without explicit approval.
