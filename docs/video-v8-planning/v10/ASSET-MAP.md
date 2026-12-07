# v10 asset map

Every image is a file in `hyperframes-v10/assets/images/`. "From v9" means copied byte-for-byte from `v9/hyperframes-v9-audio-05-review/assets/images/`. Times are on the v10 timeline. A shot stays fully visible until the next shot's 0.5 s push completes. Evidence types:
- **Genuine**: a redacted Jira or Rovo test-site screen capture.
- **Genuine crop**: an enlarged crop of a redacted genuine capture, inside a framed card.
- **Card**: an editorial explanation, labelled on screen as an explanation or "not a capture". Cards are illustrative, never evidence.
- **Missing**: evidence the video does not have and does not show (see `EVIDENCE-GAPS.md`).

"Redacted" in the next column means pixels were covered or blurred in a v10-only copy; nothing was retouched, retyped or added.

| Time | Shot | Source file | Evidence | Redaction status | Narration over it |
|---|---|---|---|---|---|
| 0:00.000–0:03.260 | Jira test request | `live-jira-request.png` (from v9) | Genuine | Key details and side panel blurred; synthetic request text readable | "Every support request starts with a person." |
| 0:03.260–0:09.250 | Request description close-up | `request-detail-closeup.png` (from v9) | Genuine crop | Labelled "customer and source details hidden" | "An agent must understand the issue…" |
| 0:09.250–0:20.488 | SupportPilot Copilot panel | `screen-jira-analysis.png` (from v9) | Genuine | Panel body below the chips blurred | "The agent opens SupportPilot Copilot…" / "SupportPilot helps with that first pass…" |
| 0:20.488–0:26.968 | Analysis zoom (intent, urgency, sentiment) | `analysis-redacted.png` (from v9) | Genuine crop in an explanatory frame | **Summary text redacted.** The narration says "concise summary", but the summary is not readable. | "The panel suggests likely intent, urgency, sentiment, and a concise summary." |
| 0:26.968–0:37.288 | "Analysis inside Jira" | built-in card `privacy-in-jira` | Card ("architecture explanation · not a capture") | — | Model (Claude Haiku 5.5 via Forge); "Treat the analysis as guidance…" |
| 0:37.288–0:48.758 | Why this draft and source | `screen-jira-source.png` (from v9) | Genuine | Draft text blurred; synthetic past-request title IT-13 and 95% relevance readable | "Here's why this draft includes a source… 95 percent relevance." |
| 0:48.758–0:54.858 | Past request vs help article | card `source-kind` | Card | — | "It is a past request… Internal notes are excluded." |
| 0:54.858–1:04.037 | Review a cross-request match | card `source-caution` | Card | — | "An eligible public answer may come from another customer's request…" |
| 1:04.037–1:07.797 | Apply triage control | `analysis-panel-closeup.png` (from v9) | Genuine crop | Summary redacted | "SupportPilot can suggest a priority and category." |
| 1:07.797–1:14.577 | Apply triage result | `screen-jira-triage-applied.png` (from v9) | Genuine | Panel body blurred | "Jira fields change only when the agent selects Apply triage. The panel confirms the change," |
| 1:14.577–1:19.157 | Undo result | `screen-jira-triage-undone-v10-redacted.png` (**new in v10**) | Genuine | **New:** the summary line naming the reporter's first name is covered. v9 leaves it half-legible. | "…and Undo restores the previous priority and removes the label." |
| 1:19.157–1:23.097 | Draft reply, opening lines | `draft-start-v10-nocursor-redacted.png` (**new, 2026-12-07 rev. 2**) | Genuine crop, readable | Crop of `public/materials/video-live/review/e2e-2026-12-04/02_sources-and-draft.png` (IT-17, 4 Dec run, SHA-256 `7d0b3630…f122`), x383 y623 500×49 px, scaled ×3. Browser tabs, URL, top-bar avatar and side panel are outside the crop. The reporter persona's first name is covered by a grey box labelled "NAME". **No cursor**: capture 02's pointer sits above the draft box, outside the crop. On-screen label "DRAFT REPLY · GENUINE JIRA CAPTURE · 4 DEC RUN · NAME REDACTED". | "The agent can edit the draft, then choose its audience." |
| 1:23.097–1:31.197 | Rest of the draft, help line and audience buttons | `draft-actions-v10.png` (new in v10) | Genuine crop, readable | Crop of `…/e2e-2026-12-04/06_visibility-controls.png` (IT-17, 4 Dec run, SHA-256 `eff62c8b…`), x383 y208 502×290 px, scaled ×3. Shows the draft text, "Review and edit the draft. Nothing is posted until you choose…", **Approve and reply to customer** and **Post as internal note**. Excluded by the crop: the pointer (y≈595), the "Analysis mode … No data leaves Atlassian cloud." line, browser chrome and avatar. No personal data in the crop. | "An internal note is visible to agents; an approved reply is public. Nothing is posted until an agent chooses an action." |
| 1:31.197–1:34.877 | Approved reply in Jira | `screen-jira-approved-v10-redacted.png` (**new in v10**) | Genuine | Comment body blurred. **New:** the agent's "MF" avatar initials are blurred (v9 shows them). | "In this example, the agent approves a public reply," |
| 1:34.877–1:38.285 | Customer portal | `screen-portal-reply-v10-redacted.png` (**new in v10**) | Genuine | **New:** reporter email, public reply text and "Approved by" name covered. These are readable in the v9 file. | "…and the customer can see it in the portal." |
| 1:37.605–1:48.465 | Rovo step 1 | `screen-rovo-step1.png` (from v9) | Genuine, Rovo test site | Request details redacted; labelled "Rovo agent · separate integration" | "Rovo is a separate integration… first, review the exact reply and audience;" |
| 1:48.465–1:53.185 | Rovo step 2 | `screen-rovo-step2.png` (from v9) | Genuine, Rovo test site | **Approval code hidden** | "then, make a second call using the same request, text, and audience," |
| 1:53.185–1:55.454 | Rovo result | `screen-rovo-success.png` (from v9) | Genuine, Rovo test site | — | "together with the approval token." |
| 1:55.454–2:05.654 | Security notice | `live-jira-security-v10-redacted.png` (**new, 2026-12-07 rev. 2**) | Genuine (separate test request) | Request body blurred (as in v9). **New:** the last line of the test request's own text, "refund has been issued. Thanks!", is blurred at the top edge (x612–1472, y0–56), and half-cut text fragments at x1390–1480, y910–1080 are blurred. That line is part of the injected instruction the Security notice says was "treated as data and not followed"; shown alone it read like a refund confirmation. On-screen label adds "REQUEST TEXT BLURRED". | "A separate test request demonstrates the Security notice…" |
| 2:05.654–2:11.544 | Manual review | card `manual-review` | Card ("not a screenshot of a moderation result") | — | "If Atlassian content moderation blocks a request…" |
| 2:11.544–2:22.744 | External MCP data boundary | card `privacy-external` (v10 wording) | Card: "data-path explanation · no MCP run shown"; note "This video does not demonstrate an external MCP run." | — | "With an external MCP client, request-derived analysis…" |
| 2:22.744–2:33.928 | Short-lived MCP approval record | card `privacy-retention` | Card ("retention explanation · not a capture") | — | "Forge temporarily stores… up to 48 hours before deletion." |
| 2:33.928–2:39.868 | Support for people, with context | card `closing-flow` | Card | — | "SupportPilot brings a customer request…" |
| 2:39.868–2:42.328 | The agent stays in control | card `human-control-close` | Card | — | "The agent stays in control." |
| 2:42.328–3:05.759 | Devpost QR end card | `outro-qr-card.png` (from v9) | Project link | Decoded locally from the image and from a rendered still at 2:55: `https://devpost.com/software/supportpilot-ai-w4mz2d`. The card says it is not a support portal. | QR sentences, then 12.5 s of silence |

## Media no longer used, or never used

- `screen-portal-reply.png` (v9): reporter email, reply text and the approver's real name are readable. Replaced in v10. **The v9 review render contains this frame.**
- `screen-jira-triage-undone.png` (v9): the summary line's first name is half-legible. Replaced in v10.
- `screen-jira-approved.png` (v9): the agent's "MF" avatar initials are visible. Replaced in v10.
- The unredacted v9 copies of these screens have been deleted from `hyperframes-v10/assets/images/`, so they cannot be mounted by mistake.
- `architecture-in-jira.png` (v9): its card says "No external AI service is called", too broad next to the external-MCP data path. Replaced with the `privacy-in-jira` card.
- `live-jira-security.png` (v9 copy, still in `assets/images/`, not mounted): shows the "refund has been issued. Thanks!" fragment. Replaced by `live-jira-security-v10-redacted.png`. **The v9 review render contains this frame.**
- `draft-start-v10-redacted.png` (first v10 draft crop, from e2e capture 05, kept for history, not mounted): the mouse pointer and its blue click highlight cover "this" and part of "Frequent". Replaced by `draft-start-v10-nocursor-redacted.png`.
- `live-jira-audience.png` and `audience-controls.png` (v9 copies, not mounted): the blurred-draft audience shots used before the readable draft crops.
- Not used: `public/materials/video-live/screenshot-candidates/05_choose_audience.png`, `v6-preview/assets/clean/audience.png`, the full-frame e2e and source screenshots (only the two crops above are used), the portal-form video, the MCP cards, and all raw recordings. See `EVIDENCE-GAPS.md`.
