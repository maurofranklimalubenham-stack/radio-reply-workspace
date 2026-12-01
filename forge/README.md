# SupportPilot AI — Forge app

The Forge app submitted to Codegeist 2026. It adds a **SupportPilot Copilot** issue panel to Jira Service Management requests and a **SupportPilot Agent** for Rovo.

## Where to find it in Jira

Open a request. In the row of icon buttons under the request title, click the **Atlassian "A" logo icon** (tooltip: "SupportPilot Copilot"). The panel opens below the description and the analysis starts at once.

## What it does

1. Reads the request through the Jira REST API (`api.asApp().requestJira`): summary, description, comments and reporter.
2. Classifies intent, urgency and sentiment, and ranks a built-in set of sample knowledge-base articles by keyword overlap.
3. Shows a summary, the reasoning and the sources, and an editable draft reply.
4. Posts the reply as a comment only when the agent clicks **Approve and post reply**.

The Rovo agent offers the same flow through two actions, `analyse-issue` (GET) and `post-approved-reply` (CREATE). Rovo shows a confirmation card with the exact inputs before a CREATE action runs.

## Honest scope

- Analysis is deterministic rules in `src/ai.ts`. No external AI model is called.
- The knowledge-base articles are bundled examples in `src/ai.ts`, not your site's knowledge base.
- No data leaves Atlassian cloud and nothing is stored. Scopes: `read:jira-work`, `write:jira-work`.

## Files

| File | Purpose |
|---|---|
| `manifest.yml` | Issue panel (UI Kit, `render: native`), resolver, Rovo agent, two actions, scopes |
| `src/frontend/index.tsx` | The panel UI, built with UI Kit (`@forge/react`) |
| `src/resolver.ts` | Resolver functions called by the panel: `analyse`, `postReply` |
| `src/actions.ts` | Rovo action handlers: `analyseIssue`, `postApprovedReply` |
| `src/jira.ts` | Jira REST calls: read the request, post the approved comment |
| `src/ai.ts` | Deterministic analysis and the sample knowledge-base articles |

## Develop and deploy

```bash
cd forge
npm install
forge deploy                    # development environment
forge deploy -e production      # production, used by the installation link
forge install --upgrade -e production
```

Test every change in development before deploying to production.
