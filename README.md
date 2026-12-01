# SupportPilot AI

A human-in-the-loop copilot for Jira Service Management, built on Atlassian Forge for **Codegeist 2026**.

This repository holds **two separate things**:

| Folder | What it is | Connected to Jira? |
| --- | --- | --- |
| [`forge/`](forge/) | **The Forge app that is submitted.** A SupportPilot Copilot panel inside every Jira Service Management request, plus a Rovo agent. | **Yes** |
| `src/` (repository root) | A standalone **web prototype** built with Lovable, showing the wider product vision (dashboard, inbox, analytics). Demo mode with sample data. | **No** |

## The Forge app (what judges test)

- **Videos:** demo https://youtu.be/DXoIOWoKv44 · 2-minute install & test guide https://youtu.be/RewIS6fVUaw
- **Install:** use the installation link in the Devpost submission's testing instructions.
- **App ID:** `1cbc8ec6-d4e4-403e-a044-b137f10f2cf7`
- **How it works:** the panel reads the request (summary, description, comments, reporter), classifies intent, urgency and sentiment, ranks a **built-in set of sample knowledge-base articles** by keyword overlap and drafts a reply. Nothing is posted until the agent clicks **Approve and post reply**.
- **Honest scope:** the analysis is **deterministic rules inside the Forge function**. No external AI model is called, no data leaves Atlassian cloud, and the app stores no data. The knowledge-base articles are bundled examples; the app does not read your own JSM or Confluence knowledge base yet.

See [`forge/README.md`](forge/README.md) for the architecture.

## The web prototype (not connected to Jira)

- **Live:** https://radio-reply-workspace.lovable.app
- Dashboard, inbox with a copilot panel, customers and analytics, all with sample data and clearly labelled demo mode.
- The Knowledge base and Settings pages are not finished.
- Its AI and Atlassian service layers (`src/services/ai.ts`, `src/services/atlassian.ts`) are deliberately "not connected".

## Policies

[Privacy policy](PRIVACY.md) · [Terms of service](TERMS.md)

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c2d11715-9348-42e7-8576-d8e07e16a832).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
