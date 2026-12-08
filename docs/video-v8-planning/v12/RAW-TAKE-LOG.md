# v12 raw take log (8 Dec 2026)

OBS captured the Claude desktop app's built-in browser pane, which the agent drove. The source files are in `C:\Users\mauro\Videos` (not in the repo). They were checked from contact sheets (one frame every 1.5–14 s). The full every-frame privacy scan runs on the edited render, as for v11b.

## Usable material

| Scene | File | Approx. range | Content |
|---|---|---|---|
| 1 Customer asks | `2026-12-08 13-18-22.mp4` | 0:00–1:20 | Demo Customer opens the portal, "Get IT help", types the VPN request, Send → IT-21 created, "Request submitted successfully" |
| 2–3 Analysis | `2026-12-08 14-33-22.mp4` | 0:00–1:05 | IT-21 opened as agent, live analysis (VPN connectivity, high, negative), Summary, Why this draft citing IT-13 (95% relevance), "Analysed by Atlassian-hosted AI (Claude Haiku)" |
| 4 Triage + Undo | same | 1:05–2:05 | Details shows Medium → Apply triage → High + label `supportpilot-network` → Undo → Medium, label removed |
| 5 Edit + internal note | same | 2:05–2:55 | "Hi" → "Hello" in the draft, Post as internal note, the note shown with the lock icon (internal) |
| 6 Public reply | same | 2:55–3:35 | Analyse again, Approve and reply to customer, the reply in Activity |
| 8 Injection (IT-20) | same | 3:35–4:50 | Security notice, a draft without a refund promise; nothing posted |
| 7 Customer view | `2026-12-08 14-40-35.mp4` | 0:43–1:48 | IT-21 in the portal as Demo Customer: the public reply is visible, the internal note is not |

## Not usable

- `13-17-05`, `13-26-14`, `13-29-48`, `14-28-37`, `14-31-38`, and `13-18-22` after 1:20. These hold sign-ins, account switches, the false "MCP reply is being processed" banner from before the 6.1.0 fix, and the DEV panel check.
- All takes from before 13:15 (the IT-19 take and the customer password set-up).

## Privacy items to handle in the edit

1. **"Approved by [712020:…]"**: the approving agent's raw Atlassian account ID, at the end of both posted comments. It appears in 14-33-22 (scenes 5–6) and 14-40-35 (scene 7). It must be covered: it identifies the owner's account. This is also an app defect (the mention does not resolve to a display name), to fix separately.
2. **"MF" avatar** at the top right of every Jira frame (agent scenes). Cover it.
3. **Demo Customer hover card** with the mail.tm address, around 14-33-22 1:10. It is a synthetic address, but cut the frames anyway.
4. **The Atlassian log-out page** showing the owner's name and email, in the switch before scene 7. It lies outside the usable ranges. Confirm with the every-frame scan.
5. **Agent-action badges** from the pane ("Clicking", "Opening a page", "Reading page"), small orange pills at the bottom left. They are not product UI. Cover them, or accept them as an honest sign that the agent drove the browser (owner's call).

## Product changes made during the session

- Production 6.1.0 was deployed by the VS Code Copilot agent at the owner's instruction (`Fix and deploy`). It fixes the panel showing "MCP reply is being processed" on every request. The fix is verified on IT-20 and IT-21 in production.
- A development installation (version 10) is now also on the test site. Its panel was removed from IT-20's view. Consider uninstalling it before judging.
