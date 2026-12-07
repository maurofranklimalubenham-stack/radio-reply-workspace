# v10 narration: sentences kept from the existing audio

No new audio was generated, and no approved recording was changed. Each line below is a whole sentence taken from the existing ElevenLabs block MP3s, played in this order. Sentence numbers follow `narration-blocks/<block>.txt`. Media in/out are the cut points inside each MP3, in seconds, at the midpoint of the pause.

| # | Timeline | Block | Sentences | Media in → out | Text |
|---:|---|---|---|---|---|
| 1 | 0:00.000 | 01 | 1–2 | 0.000 → 8.880 | Every support request starts with a person. An agent must understand the issue, find useful context, and write a response. |
| 2 | 0:08.880 | 02 | 7 | 24.870 → 28.918 | The agent opens SupportPilot Copilot from the app icon. |
| 3 | 0:12.928 | 01 | 3 | 8.880 → 16.440 | SupportPilot helps with that first pass inside Jira Service Management, while the agent makes every decision. |
| 4 | 0:20.488 | 03 | 1–3 | 0.000 → 16.800 | The panel suggests likely intent, urgency, sentiment, and a concise summary. The app's configured model is Claude Haiku 5.5, accessed through Atlassian Forge. Treat the analysis as guidance, not an automatic decision. |
| 5 | 0:37.288 | 03 | 5–9 | 22.730 → 49.480 | Here's why this draft includes a source. In this example, SupportPilot cites a similar resolved request in the same project, with 95 percent relevance. It is a past request, not a knowledge-base article. Internal notes are excluded. An eligible public answer may come from another customer's request, so the agent should check its relevance and personal details before relying on it. |
| 6 | 1:04.037 | 04 | 1–7 (all) | 0.000 → 33.567 | SupportPilot can suggest a priority and category. Jira fields change only when the agent selects Apply triage. The panel confirms the change, and Undo restores the previous priority and removes the label. The agent can edit the draft, then choose its audience. An internal note is visible to agents; an approved reply is public. Nothing is posted until an agent chooses an action. In this example, the agent approves a public reply, and the customer can see it in the portal. |
| 7 | 1:37.605 | 05 | 5–6 | 25.540 → 43.389 | Rovo is a separate integration. The redacted test-site captures illustrate its two-step flow: first, review the exact reply and audience; then, make a second call using the same request, text, and audience, together with the approval token. |
| 8 | 1:55.454 | 06 | 1–3 | 0.000 → 15.840 | A separate test request demonstrates the Security notice. SupportPilot treats instructions inside customer text as data, not commands. If Atlassian content moderation blocks a request, the app marks it for manual review. |
| 9 | 2:11.294 | 06 | 5–6 | 21.330 → 43.964 | With an external MCP client, request-derived analysis and proposed replies return to that client and may be processed by its AI provider under its own terms. Forge temporarily stores the exact MCP reply and approval metadata for 15 minutes; expired records may remain for up to 48 hours before deletion. |
| 10 | 2:33.928 | 07 | 1–4 (all) | 0.000 → 19.331 | SupportPilot brings a customer request and useful context into the agent's workflow. The agent stays in control. Scan the QR code for the Devpost project, installation link, and testing instructions. The QR code opens the project page, not a customer support portal. |

Voice ends at **2:53.259**. A silent QR hold runs for **12.5 s**, to **3:05.759**.

## Sentences omitted, and why

| Block | Sentence | Reason |
|---|---|---|
| 01 | 4–5: admin installs once; customers use the existing portal | The brief asks for no installation preamble. The Devpost end card lists the app-install link and test instructions. |
| 02 | 1–6: portal link, illustrative handoff, portal footage, queue graphic, "Next, we switch to…" | The footage shows form entry only, so the section adds no product evidence. Cutting it makes no submission or routing claim and puts the product on screen at 0:00. |
| 03 | 4: rules-based fallback | No genuine capture of the fallback exists; v9 showed a card. |
| 03 | 10: site articles and labelled samples | Not shown in any capture used. |
| 05 | 1–4: external MCP workflow and the "cards are illustrative" disclosure | No genuine MCP capture. MCP is omitted from the demonstration (`EVIDENCE-GAPS.md`). |
| 06 | 4: "Inside Jira, analysis uses Claude Haiku through Atlassian Forge." | Repeats block 03 sentence 2. |

The external-MCP data-path and retention sentences (block 06, sentences 5–6) are kept. Without them the video could imply that all data stays inside Atlassian.

## Wording the owner should approve

1. Block 06 sentence 5 now follows "…marks it for manual review." directly. On screen it pairs with a card saying "This video does not demonstrate an external MCP run".
2. Block 02 sentence 7 has been moved ahead of block 01 sentence 3. It is the same voice and settings but a different take; check that the tone match is acceptable.
3. The readable AI draft is now shown (2026-12-07) from genuine e2e crops; no narration changed. Block 04 sentence 4, "The agent can edit the draft, then choose its audience", runs over the draft opening; sentences 5–6 run over the rest of the draft and the two audience buttons. *Earlier note, kept for history: "The readable AI draft is still missing."*
