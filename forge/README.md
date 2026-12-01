# SupportPilot AI — Forge app

Atlassian Forge app for Codegeist 2026. Adds a **SupportPilot Copilot** panel
to every Jira Service Management request and a **Rovo agent** that can analyse
issues and post agent-approved replies.

## First-time setup

```bash
cd forge
npm install
forge login          # browser opens — log in with your Atlassian account
forge register       # creates the App ID and writes it into manifest.yml
forge deploy         # builds and deploys to the Atlassian development environment
forge install        # choose your site (supportpilot-mauro.atlassian.net) and product (Jira)
```

After `forge install`, open any JSM request on your site and the
**SupportPilot Copilot** panel will appear in the right-hand sidebar.

## Development loop

```bash
forge deploy         # redeploy after code changes
forge tunnel         # optional: live reload during development
```

## Architecture

| File | Purpose |
|---|---|
| `manifest.yml` | Declares the issue panel, Rovo agent, resolver functions, and Jira scopes |
| `src/ai.ts` | Pure analysis functions (intent, urgency, sentiment, KB ranking, draft) — ported from the Lovable app's `src/services/ai.ts` |
| `src/resolver.ts` | Forge resolver: reads JSM issues via Jira REST API, calls `ai.ts`, posts approved comments |
| `src/panel.tsx` | Forge UI component rendered inside the JSM issue panel |

## Connecting to the Lovable app

The Lovable app (`../src/`) has two service seams ready for live data:

- `src/services/ai.ts` → replace `demoAIService` with a server function that
  calls this Forge app's resolver (or a live LLM declared in `manifest.yml`).
- `src/services/atlassian.ts` → replace `notConnectedAtlassianService` with
  `forgeAtlassianService` once the Forge app is installed and the App ID is set.

## Demo mode

All analysis in `src/ai.ts` is deterministic and runs on Atlassian's servers.
No external AI API is called. The panel clearly labels outputs as **Demo mode**.
To switch to a live LLM, declare an `externalPermissions` entry in
`manifest.yml` and replace the `analyse()` call in `resolver.ts`.
