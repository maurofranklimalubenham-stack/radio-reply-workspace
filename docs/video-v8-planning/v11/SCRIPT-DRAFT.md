# v11 narration — Path 2 draft (for owner approval)

**Status:** 2026-12-07. N1 and N2 approved by the owner as written ("Approve N1 and N2"); text in `../narration-blocks/v11-new-lines.txt`. Not yet generated. The reused sentences are already-approved audio.

Most of the voice is **reused unchanged** from the approved ElevenLabs audio ([owner's cloned voice], v4, s50, sim81), cut by sentence. Times are measured from the word alignments in `v10b/hyperframes-v10b/assets/audio/alignment/`. Only **two new sentences** (N1, N2) need approval and generation by the owner in the ElevenLabs interface, with the same voice and settings.

| Beat | Picture | Narration | Source | Length |
|---|---|---|---|---:|
| 1 Portal | A 05:10–05:41 | "Every support request starts with a person." | 01 s1 (0.00–2.56) | 2.6 s |
|  |  | **N1 (new):** "Here, a customer asks for help through the team's service portal." | new | ≈3.5 s |
| 2 Jira | A 06:00–06:17 | **N2 (new):** "In Jira, the agent opens the request, and SupportPilot analyses it in the panel." | new | ≈4.5 s |
|  |  | "SupportPilot helps with that first pass inside Jira Service Management, while the agent makes every decision." | 01 s3 (9.30–16.06) | 6.8 s |
| 3 Analysis | A 06:17–06:50 | "The panel suggests likely intent, urgency, sentiment, and a concise summary. The app's configured model is Claude Haiku 5.5, accessed through Atlassian Forge. Treat the analysis as guidance, not an automatic decision." | 03 s1–s3 (0.00–16.52) | 16.5 s |
| 4 Why this draft | A 06:50–07:10, 08:09–08:30 | "Here's why this draft includes a source. In this example, SupportPilot cites a similar resolved request in the same project, with 95 percent relevance." | 03 s5–s6 (23.12–33.48) | 10.4 s |
|  |  | "An eligible public answer may come from another customer's request, so the agent should check its relevance and personal details before relying on it." | 03 s9 (40.30–49.20) | 8.9 s |
| 5 Triage | A 07:10–07:35 | "SupportPilot can suggest a priority and category. Jira fields change only when the agent selects Apply triage. The panel confirms the change, and Undo restores the previous priority and removes the label." | 04 s1–s3 (0.36–14.40) | 14.0 s |
| 6 Audience | A 08:09–08:40, 09:31–09:50; 7 Dec IT-16 stills | "The agent can edit the draft, then choose its audience. An internal note is visible to agents; an approved reply is public. Nothing is posted until an agent chooses an action. In this example, the agent approves a public reply, and the customer can see it in the portal." | 04 s4–s7 (15.12–33.24) | 18.1 s |
|  |  | "Internal notes stay internal. Here, an agent posts a note from the SupportPilot panel. In Jira, agents see it, marked internal. In the customer portal, the same request shows nothing." | 04b s1–s4 (0.00–13.11) | 13.1 s |
| 7 Injection | B 00:00–00:42, 01:36–01:54 | "A separate test request demonstrates the Security notice. SupportPilot treats instructions inside customer text as data, not commands." | 06 s1–s2 (0.00–9.50) | 9.5 s |
| 8 Rovo | Rovo stills | "Rovo is a separate integration. The redacted test-site captures illustrate its two-step flow: first, review the exact reply and audience; then, make a second call using the same request, text, and audience, together with the approval token." | 05 s5–s6 (25.84–43.02) | 17.2 s |
| 9 Close | A 13:20–14:40, then QR | "SupportPilot brings a customer request and useful context into the agent's workflow. The agent stays in control. Scan the QR code for the Devpost project, installation link, and testing instructions. The QR code opens the project page, not a customer support portal." | 07 s1–s4 (0.00–18.98) | 19.0 s |

**Voice total ≈ 2:24** (143.6 s of speech) plus ≈ 6 s of pauses between beats, i.e. about **2:30**. Add the QR hold (D4: 5–6 s or 12.5 s): **≈ 2:36–2:43** in all (v10b: 3:19).

## What is dropped, and why

| Dropped | Reason |
|---|---|
| 01 s2, s4, s5 (agent tasks; admin installs once; customers need no account) | s2 overlaps s3; the install facts go to the Devpost text |
| all of block 02 | it says "the submission itself is not shown", which is **no longer true**: recording A shows Send and "Request submitted successfully". Replaced by N1/N2 |
| 03 s4 (rules-based fallback), s7–s8, s10 | no footage; detail for the Devpost text |
| 05 s1–s4 (external MCP) | no MCP run is shown; stated in the Devpost text instead of a disclaimer card |
| 06 s3 (manual review), s4–s6 (MCP data path, retention) | no footage of either; Devpost text |

## Checks before approval

- **N1 and N2 are the only new words.** Every other sentence is the approved audio, unchanged; the joins between cut sentences need listening.
- The narration never extends "No data leaves Atlassian cloud" (a UI line) to Rovo or an external client.
- "In this example" (03 s6, 04 s7) now refers to IT-17 (3 Dec footage). The internal-note lines refer to IT-16 (7 Dec). Labels name each request.
