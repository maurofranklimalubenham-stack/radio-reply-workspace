# v12 — YouTube upload sheet (prepared, not uploaded)

**Nothing has been uploaded.** The owner reviews the whole video, uploads it, and approves every external step (`docs/VIDEO_PRODUCTION_RULES.md`). The Devpost form changes only on the owner's explicit instruction.

## Files

| Field | Value |
|---|---|
| Video | `docs/video-v8-planning/v12/supportpilot-v12-draft-2026-12-08.mp4` (SHA-256 in `RENDER-VALIDATION.md`) |
| Subtitles | `docs/video-v8-planning/v12/supportpilot-v12-2026-12-08.en.srt`: English, 36 cues, timed to the final voice track |

## Settings

| Setting | Value |
|---|---|
| Visibility | **Unlisted** or **Public**, never Private. The Codegeist rules require the video to be publicly accessible on YouTube when submitted; an unlisted video is reachable by anyone with the link. |
| Audience | No, it's not made for kids |
| Category | Science & Technology |
| Video language | English |
| Subtitles | Upload the `.srt` above as **English**. Do not use auto-sync, and do not keep the auto-generated captions as the main track. |
| Altered or synthetic content | The narration is an ElevenLabs voice. The description says so. Answer YouTube's question as the owner judges for their own voice. |
| Thumbnail | Automatic, or a frame showing the SupportPilot Copilot panel in Jira (owner's choice). No frame with an unredacted ID. |
| Comments and licence | Owner's choice. Standard YouTube licence. |

## Title

```
SupportPilot AI — live demo in Jira Service Management (Codegeist 2026)
```

## Description

```
SupportPilot AI is a Forge app for Jira Service Management, built for Codegeist 2026. This is a live screen recording of the app running on our test site: a customer raises a request in the portal, and the agent uses the SupportPilot Copilot panel in the Jira issue view.

What you see:
- Live analysis of the request: intent, urgency, sentiment and a short summary
- "Why this draft": the similar resolved requests and knowledge base pages used, with their relevance
- Apply triage (priority + label) only on the agent's click, with Undo
- An editable draft: post it as an internal note (agents only) or approve it as a public reply
- The customer portal shows the public reply, not the internal note
- A prompt-injection test: customer text is treated as data, a security notice appears, and the draft promises no refund

The in-app analysis runs on Claude Haiku through Atlassian's Forge LLM API. That LLM call is hosted by Atlassian.

Install link and testing instructions: https://devpost.com/software/supportpilot-ai-w4mz2d

Notes: footage is sped up where marked on screen. Account IDs, personal avatars and the browser's automation badges are blurred or removed. Test data is synthetic. Narration voice generated with ElevenLabs.

Chapters
0:00 Intro
0:12 The customer raises a request
0:24 The agent opens it in Jira
0:40 Analysis and "Why this draft"
0:59 Apply triage and Undo
1:14 Internal note and public reply
1:38 What the customer sees
1:49 Prompt-injection test
2:10 Devpost link (QR)
```

### Why the description is worded this way

- The "hosted by Atlassian" claim covers **only the in-app Forge LLM call**. It matches `forge/README.md` lines 25 and 72. The description does not mention Rovo or MCP. An external MCP client can send request-derived data to that client's own AI provider, so the claim must never be widened to "no data leaves Atlassian" for the whole app.
- The chapter times are the start times of the v12 shots (`plan.json`). YouTube needs at least 10 s per chapter, so the internal note (1:14) and the public reply (1:30) share one chapter.
- Nothing is claimed that the footage does not show. There is no duplicate claim and no "refuses to post" claim.

## After upload (only when the owner gives the new link)

1. Update the **Videos** row of `README.md`, which still points to `https://youtu.be/HODxgo1k9ko`, in one small commit. Nothing else changes in it.
2. The owner changes the video link on the Devpost submission form (steps prepared then), before **22 Dec 2026, 12:00 PT (20:00 UTC)**.
3. In a private/incognito window, open `https://devpost.com/software/supportpilot-ai-w4mz2d` and check that the embedded video is v12 and plays.
