# SupportPilot AI

**An AI copilot for Jira Service Management agents.** It reads a customer request, drafts a reply grounded in help articles, and posts nothing until a human approves it.

Built on Atlassian Forge for Codegeist 2026 (category: Apps for Business Teams).

| | |
|---|---|
| **Install on your Jira site** | [Installation link](https://developer.atlassian.com/console/install/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7?signature=AYABeDAhfVOW7ZuK9dsQUpYTpjEAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBYkCRlOCuPdqTCRE6xbvl6wAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIOrSso%2BGJvG2x377AIBEIA7oPxNWTuioCVZBqWCx5CgH4eBa5GKnhCF2qCCUy5OhjlI70IGN6wj%2Fpl6I4viWSP%2B%2Bd0EBGyMikEEBugAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgETLTEswSx90Q%2BarRGa2yHxAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMxUy5RficEgdNCgF4AgEQgDskUbyD01F5A9DtqgGj5EMDl6VZTGHhmj0T5aFJFLyCcyTKAty2wMVgo4GUBJxP7TXyvrMLKoVR%2BctSMQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAQelBV%2FjzP9p5zjvXntg8BoAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAysFcD0S%2FgPg6wXNXgCARCAO6pBF7g0dTVwwjDyfPpAwLU3rL6NWkjYXa9OZBlsBn%2BRETCI%2BtZPkq3xhIzkZ1a1OH%2BdFl2STnuvVhKBAgAAAAAMAAAQAAAAAAAAAAAAAAAAAH2PJP0sXQdj4tvNWV1Dt07%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJDVKkcqx6O8DilML7sQUIRac%2BEubfEjwV4P7PeiG0jrNbQn50CSAYnJnDaMt%2BhAd8DGnNwQILV5YiUor4NFg%2BitoM%3D&product=jira) (a Jira site admin installs it once) |
| **Project page** | [Devpost: SupportPilot AI](https://devpost.com/software/supportpilot-ai-w4mz2d) |
| **Videos** | [Demo](https://youtu.be/HODxgo1k9ko) · [2-minute install & test guide](https://youtu.be/w1fqgxu2aj0) |

## Who it's for

- **Support agents** on Jira Service Management use it inside every request, every day.
- **The Jira site admin** installs it once from the installation link. No account, API key or setup is needed.
- **Customers** never see the app. They only receive the reply an agent approved.

## How to use it (3 steps)

1. **Open a request** in your Jira Service Management space.
2. **Open SupportPilot** from the row of buttons under the request title: either the Atlassian "A" icon (tooltip "SupportPilot Copilot") or **Apps → View app actions → SupportPilot Copilot**, depending on your site.
3. **Review the analysis and the draft** (intent, urgency, sentiment, summary, why this draft, cited articles), edit the reply if you like, and click **Approve and post reply**. It is added to the request as a comment ending with **"Approved by @you"**, so every reply records which agent approved it. Nothing is posted before you click.

You can also ask the **SupportPilot Agent** in Rovo to analyse a request; Rovo asks you to confirm before it posts anything.

## How it works

- The request is analysed by **Claude Haiku hosted by Atlassian through the Forge LLMs API**. The request never leaves Atlassian cloud and no external AI service is called.
- Customer text is treated strictly as data. If it contains instructions aimed at the assistant, the panel shows a **Security notice**.
- If Atlassian's content moderation blocks a request, the app does not analyse it: it marks it **Needs manual review** and offers a neutral holding reply.
- If the AI is unavailable or its answer is invalid, the panel falls back automatically to **deterministic rules** and says so.
- The panel always shows which mode produced the result.

**Honest scope:** the cited knowledge-base articles are a built-in set of sample articles. The app does not read your own JSM or Confluence knowledge base yet. It stores no data.

Code and architecture: [`forge/README.md`](forge/README.md).

## Repository layout

| Folder | What it is | Connected to Jira? |
|---|---|---|
| `forge/` | **The SupportPilot app** that is installed and judged: the Copilot panel and the Rovo agent. | Yes |
| `src/` (repository root) | A separate web prototype built with Lovable, showing a wider product vision (dashboard, inbox, analytics) with sample data. | No |

## Policies

[Privacy policy](PRIVACY.md) · [Terms of service](TERMS.md)

## Separate web prototype (not connected to Jira)

Live at https://radio-reply-workspace.lovable.app, in clearly labelled demo mode with sample data. Its Knowledge base and Settings pages are not finished, and its AI and Atlassian service layers (`src/services/ai.ts`, `src/services/atlassian.ts`) are deliberately not connected. It is not part of the installed app.

To run it locally (Node.js and npm):

```bash
npm i
npm run dev
```
