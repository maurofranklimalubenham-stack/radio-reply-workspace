# Feature and evidence matrix

| Feature | Code / automated coverage | Manual or visual evidence | Public-video treatment |
|---|---|---|---|
| Jira SupportPilot panel | forge/manifest.yml, forge/src/analysis.ts, forge/src/frontend/index.tsx; automated cases exist in analysis.test.ts and grounding.test.ts | Genuine portal/Jira captures in the v9 render and docs/screenshots; the v9 frame sample shows the portal form, Jira request, source explanation, and audience controls | Shown with real test-site captures and explanatory cards |
| AI model and fallback | manifest.yml declares the Forge LLM module; validation and fallback are in analysis.ts / ai.ts; test cases exist in analysis.test.ts | The v9 render explains the Atlassian-hosted Claude path and fallback; graphics are labelled as explanations | In-Jira Forge model call does not call an external AI service |
| MCP tools | manifest.yml declares rovo:mcp and the analysis, approval-request, and publish tools; actions.test.ts and mcp-approval.test.ts contain automated coverage | docs/video-v8-planning/01-mcp-evidence-inventory.md records textual OAuth, read-only analysis, approval, publication, and API evidence. The prior controlled test was reported as internal with Jira API public: false. No saved public-ready capture exists for these steps. | Clearly labelled “illustrative workflow — no run captured”; do not call it a live demonstration |
| Rovo Agent | manifest.yml declares rovo:agent and the two actions; coverage exists in actions.test.ts | Redacted test-site capture series includes docs/screenshots/23_rovo_pick_supportpilot_agent.jpg through 30_rovo_note_on_request_approved_in_rovo.jpg, including approval-code and posted-note states | Separate from MCP; captured test-site sequence is shown as Rovo |
| Privacy / storage | PRIVACY.md, README.md, forge/README.md, forge/src/mcp-approval.ts, and forge/src/confirm.ts describe the two distinct data paths and TTLs | The v9 contains labelled architecture and retention explainers; these are explanatory graphics, not screenshots of live settings | State the Forge LLM path and external MCP-client path separately; never claim that all MCP data stays in Atlassian |

Later, on 2026-12-16, a separate Rovo run on `one-atlas-igij` production 6.9.0 tested analysis, approval, internal publication and same-token replay on ITS-6267. The local, Git-ignored evidence index records these observations; a later Jira API read confirmed internal comment `84938`. Some local screenshots are cropped. Cross-user token rejection and Rovo availability on the judge site remain unverified. See the [E2E report](../e2e-final-2026-12-16/FINAL-E2E-REPORT.md#f--rovo). This later Rovo run is not MCP evidence and does not change what the v9 video shows.

## Claims to remove or qualify

- Replace unqualified “no data leaves Atlassian cloud” with the scoped Jira-panel statement and the separate external-MCP data path in the draft.
- Replace “the app stores no data” with the actual short-lived MCP approval record and Rovo used-token record retention.
- Describe sources as service-desk knowledge-base articles and eligible similar resolved requests; disclose that public past-request answers may include another customer's request. Internal notes are excluded.
- Do not imply that the v9 video shows live MCP execution. The video itself says that it does not.
- Keep Rovo distinct from the external MCP client. The saved Rovo captures do not prove an MCP run.

Automated test coverage is present; this task did not execute the tests, so this document does not claim that they passed in this run.
