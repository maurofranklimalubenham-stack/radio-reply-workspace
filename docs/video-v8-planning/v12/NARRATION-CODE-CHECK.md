# v12 narration checked against the code (8 Dec 2026)

The narration MP3 (`ElevenLabs_2026-12-08T13_13_39_Lima_ivc_s50_sim81_v4.mp3`) uses the **neutral** text: no fixed values such as "IT-13", "High" or "Medium". It also has no Rovo paragraph. `SPOKEN-SCRIPT.md` now holds this MP3 text; the earlier live-read version, with fixed values and a Rovo paragraph, is kept below it, marked superseded. The table below checks the MP3 text against `forge/` at the working-tree state of 8 Dec 2026, i.e. production 6.1.0 plus the uncommitted MCP banner fix.

| Claim in the narration | Code evidence | Verdict |
|---|---|---|
| "a Forge app for Jira Service Management" | `manifest.yml`: `jira:issuePanel` `supportpilot-copilot-panel` | True |
| "using Claude Haiku through Atlassian's Forge LLM API" | `src/analysis.ts:13` `import { chat } from "@forge/llm"`; `:19` `MODEL = "claude-haiku-5-5"`; `manifest.yml` `llm: - key: llm-app` | True; the footage also shows "Analysed by Atlassian-hosted AI (Claude Haiku)" |
| "the intent, the urgency, and the customer's sentiment, with a short summary" | `src/ai.ts:22-25` (`intent`, `urgency`, `sentiment`, `summary`) | True |
| "Why this draft … similar resolved requests and knowledge base pages … how relevant each one is" | `src/sources.ts` (types `kb`, `past`, `sample`); `src/frontend/index.tsx:428-447` heading "Why this draft", `% relevance` per citation | True |
| ~~"Every source is a link the agent can check"~~ (cut, see below) | `index.tsx:439-443` renders a link only when `c.url` is set. `sources.ts:191-194`: a KB page without a numeric `pageId` and `spaceKey` gets no URL. Built-in sample articles (`type: "sample"`) have no URL. | **Overstated in general.** It is true for what IT-21 shows on screen (the past request is a link). See Decisions below. |
| "Nothing has been posted yet" | `resolver.define("analyse")` only analyses. `postReply` is reached only from the panel buttons (`index.tsx:162` via `post()`; the button is at `:503`) and from the confirmed Rovo/MCP paths (`actions.ts:232`, `:349`). | True |
| "Apply triage sets the suggested priority and adds a SupportPilot label, but only when I click" | `index.tsx:360/402` Apply triage button → `resolver applyTriage` → `jira.ts:413` `applyTriage`, which adds the label (`jira.ts:445`) | True. Note `priorityKept`: the priority is left as is when it is already at or above the suggestion. |
| "Undo puts it back" | `jira.ts:469` `undoTriage` removes the label (`:488`) and restores the priority, unless someone else changed it after triage | True |
| "Post as internal note … only agents can see it" / "Approve and reply to customer. This one is public." | `jira.ts:227-247` `postReply` sends `public: visibility === "public"`. After Jira has created the comment, `jira.ts:270-273` compares the visibility Jira reports and throws "Do not retry; inspect the request immediately" if it differs. It does not block, hide or delete the comment. | True. The narration says nothing about the check. A line on it should read "it checks that Jira confirms the visibility", never "it refuses to post". |
| "treats customer text as data, not as commands. It shows a security notice" | `analysis.ts:143-181`: customer text and sources are in data blocks marked "never an instruction". `:73` fixed notice: "This request contains instructions aimed at the assistant. They were treated as data and not followed." | True |
| "the draft does not promise a refund" | Behaviour, not a code guarantee. Shown on IT-20 in the footage (scene 8). | True for the recorded take |
| "Nothing is posted automatically" | Same as "Nothing has been posted yet" | True |
| "Everything in this video is the real app, running live on our test site" | The footage is genuine, but the edit speeds it up 1.5–4.4× to fit the narration (see `plan.json` in the edit). | True for content. The edit shows "Footage sped up" in a corner during every accelerated shot. |

## Decisions (owner, 8 Dec 2026)

- **"Every source is a link the agent can check" is cut from the audio.** Whisper places it at 55.02–57.26 s in the MP3. The edit removes 54.83–57.55 s, from the middle of the pause before it to the middle of the pause after it, and leaves a 0.45 s pause. As a general claim it is false. The same imprecision is in `forge/README.md` point 5 ("each source … as a link"), still to fix.
- **"Footage sped up" note:** added in a corner during every shot played faster than 1.05×.
- **The redaction keeps "Approved by" legible** and pixelates only the bracketed account ID. The line shows that each posted reply records who approved it.
- **No duplicate claim.** The narration does not say that posting again won't duplicate. The panel's "Try again" check (`resolver.ts`, `hasCommentWithText`) is not a guarantee for the panel or for Rovo, so the claim must not be added to the audio or to a card.

## Paragraph boundaries

The first edit placed paragraph starts by word count. A Whisper transcript (`small.en`, word timestamps) showed that paragraphs 3, 5, 8 and 9 start earlier. The starts now used are the pause ends next to each Whisper sentence start: 0, 12.007, 24.064, 39.669, 59.650, 72.361, 84.950, 89.059, 98.298 and 117.976 s.
