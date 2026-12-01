# SupportPilot AI — Forge app

The Forge app submitted to Codegeist 2026. It adds a **SupportPilot Copilot** issue panel to Jira Service Management requests and a **SupportPilot Agent** for Rovo. For who it's for, the installation link and the 3-step guide, see the [main README](../README.md).

## Where to find it in Jira

Open a request. In the row of buttons under the request title, open the app in one of two ways, depending on your site:

- click the **Atlassian "A" logo icon** (tooltip "SupportPilot Copilot"); or
- click **Apps** (hexagon icon, "View app actions") and choose **SupportPilot Copilot**.

The panel opens below the description and the analysis starts at once.

## What it does

1. Reads the request through the Jira REST API (`api.asApp().requestJira`): summary, description, reporter, and the reporter's own comments (replies posted by the app are never fed back in).
2. Sends that text to **Claude Haiku (`claude-haiku-5-5`) through the Forge LLMs API** (`@forge/llm`), together with the sample knowledge-base articles. The model is hosted by Atlassian, so the request never leaves Atlassian cloud.
3. Validates the JSON the model returns: urgency and sentiment must be allowed values, cited article IDs must exist (with a title-match safety net), relevance is clamped to 0–1, the draft is capped in length.
4. Shows intent, urgency, sentiment, a summary, why this draft, the cited articles and an editable draft reply.
5. Posts the reply as a comment only when the agent clicks **Approve and post reply**.

The Rovo agent uses the same analysis through two actions, `analyse-issue` (GET) and `post-approved-reply` (CREATE). Rovo shows a confirmation card with the exact inputs before a CREATE action runs.

## Safety and fallbacks

| Situation | What the panel shows |
|---|---|
| Normal | "Analysed by Atlassian-hosted AI (Claude Haiku)", citations with % relevance |
| Customer text contains instructions aimed at the assistant | A **Security notice**; the text is treated as data, never as instructions |
| Atlassian content moderation blocks the request | **Needs manual review**, neutral holding reply, no automated analysis of the content |
| AI times out (20 s), is unavailable or returns invalid JSON | Automatic fallback to deterministic rules in `src/ai.ts`, labelled "rules-based fallback", citations with % keyword overlap |

In every case nothing is posted without the agent's approval.

## Honest scope

- The knowledge-base articles are bundled sample articles in `src/ai.ts`, not your site's knowledge base.
- No data is stored and nothing is sent outside Atlassian cloud. Scopes: `read:jira-work`, `write:jira-work`.
- Forge LLMs usage is billed to the developer, not to the site that installs the app.

## Files

| File | Purpose |
|---|---|
| `manifest.yml` | `llm` module (Claude), issue panel (UI Kit, `render: native`), resolver, Rovo agent, two actions, scopes |
| `src/analysis.ts` | Single analysis entry point: prompt, Forge LLMs call, validation, moderation handling, fallback |
| `src/ai.ts` | Deterministic fallback rules and the sample knowledge-base articles |
| `src/frontend/index.tsx` | The panel UI, built with UI Kit (`@forge/react`) |
| `src/resolver.ts` | Resolver functions called by the panel: `analyse`, `postReply` |
| `src/actions.ts` | Rovo action handlers: `analyseIssue`, `postApprovedReply` |
| `src/jira.ts` | Jira REST calls: read the request, post the approved comment |

## Develop and deploy

```bash
cd forge
npm install
forge deploy                    # development environment
forge deploy -e production      # production, used by the installation link
forge install --upgrade -e production
```

Test every change in development before deploying to production.
