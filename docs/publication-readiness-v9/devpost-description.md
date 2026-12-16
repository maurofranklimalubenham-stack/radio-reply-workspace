# SupportPilot AI — Devpost description draft

**Status: local draft only. Not published.** Replace the separate Devpost video field only after the v9 video has passed full playback review and has been uploaded publicly to YouTube.

## Tagline

An AI copilot for Jira Service Management that triages requests, explains its sources, and drafts replies for human approval.

## Try it out

[Install SupportPilot AI on Jira](<https://developer.atlassian.com/console/install/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7?signature=AYABeKrH6ak%2BioKrn7%2FBZNmjWsQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBF%2BZf3KsvDnjEy2dkfldCagAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDHgfgnFGJ6OTf0QY%2FQIBEIA718Hf8GYA5ifMeyF4t3zoTnpVWtH9Re1%2FKU6wrD8WhushXWOinIsjvwZ62b851xgADHq6PwZQngtkOzkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEKQqC%2ByQrz%2FkJ4nQAPV9KEAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMwj1YKrqgWx3d77%2BLAgEQgDtO87lJVEmHAdrNv%2FYl3v7d0SQbOYJwwf5NfAzKg4nwAPzY2q3Jhs4jr8gXTHZoORKxkQ95xG9eNXscXgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAQF5CkKzuq7BuVAtoCppP9sAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzSywD%2FgYkIilE8omgCARCAO7IFteCczmhkw%2Bn9o8nHXgJXfgdQlZoSdVhLPylQNq%2FQFP3FTxOb3GynTho0blE1rJWG0Qfb0I3u%2BMonAgAAAAAMAAAQAAAAAAAAAAAAAAAAAGA%2F%2FWzGy7MPmZj2fAWkXmb%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJwftDWKEXeDK7%2FG3%2BEI2gGpF%2FUajhPddR7gmt6ADTRhNpZP4ljMMZclEWgmD389GFPPHcUz%2FqKGo7nFFgCwK%2FGkZI%3D&product=jira>)

A Jira Service Management Cloud site and Jira site-admin access are required. The free JSM plan works. The site admin installs the app; customers use the team's existing service portal and do not install SupportPilot.

Follow the [installation and test guide in the project README](https://github.com/maurofranklimalubenham-stack/radio-reply-workspace#supportpilot-ai). It explains how to install the app, open the SupportPilot Copilot panel from a request, and try the sample scenarios. Source code: [GitHub repository](https://github.com/maurofranklimalubenham-stack/radio-reply-workspace).

## The problem

Support agents repeatedly read requests, work out what the customer needs, find relevant context, and write a response. AI can help with the first pass, but an incorrect or careless answer can damage customer trust. SupportPilot keeps that assistance inside the Jira Service Management workflow and leaves the decision about what is sent to a human agent.

## What the Jira copilot does

The SupportPilot Copilot issue panel presents likely intent, urgency, sentiment, and a concise summary. It explains its suggested reply and displays available source context. Sources can include the service desk knowledge base and similar resolved requests. Internal notes are excluded. A past public answer can come from another customer's request, so agents should review relevance and personal details before relying on it. Built-in sample articles appear only when real sources are unavailable and are labelled as samples.

The agent can edit the draft. Suggested priority and category do not change Jira fields until the agent chooses Apply triage; the panel reports the change and offers Undo. Nothing is posted until the agent explicitly chooses an internal note or a customer reply.

SupportPilot treats instructions inside customer text as data, not commands. It flags manipulation attempts with a Security notice. Requests blocked by Atlassian content moderation are marked for manual review. If the AI result is unavailable or invalid, the panel labels its rules-based fallback.

## MCP and Rovo are separate integrations

The Forge app declares a **rovo:mcp** module with tools for read-only issue analysis, requesting reply approval, and publishing an approved reply. An administrator must enable the tools for the site, and a compatible external MCP client connects through Atlassian OAuth. Before publication, a Jira agent reviews the exact reply and audience in the SupportPilot panel. The publishing action is bound to that approval, the same Atlassian user, and the exact text and visibility.

The v9 video labels its MCP cards as illustrative. It does not show a live MCP client call, approval, publication, or API check. A controlled internal-note test was separately recorded in the internal Codex execution history; a Jira API check reported the resulting note as internal (public: false), but there is no saved public-ready visual of that run.

The SupportPilot Agent is a separate Rovo integration. Its two actions analyse a request and post a reply only after a second call with the exact approved text, audience, and confirmation token. Redacted test-site captures show this Rovo flow; they are not evidence of the external MCP flow. Queue-level Rovo questions remain future work.

## Data processing and privacy

Inside the Jira panel, analysis uses Claude Haiku through Atlassian Forge LLMs. The panel does not call an external AI service. In a separate external MCP flow, request-derived analysis and proposed replies are returned to the connected MCP client and may be processed by that client's AI provider under its own terms.

SupportPilot does not maintain a persistent request-content database. For an MCP reply awaiting approval, Forge app storage temporarily holds the exact proposed reply and approval metadata for 15 minutes; expired records may remain for up to 48 hours before deletion. Rovo separately stores a used-token record for one hour, with the same Forge deletion window. The app does not use request data to train a model, sell it, or track users.

See the full [Privacy Policy](https://github.com/maurofranklimalubenham-stack/radio-reply-workspace/blob/main/PRIVACY.md).

## What the video demonstrates

The Jira and portal sections use genuine redacted test-site captures mixed with clearly labelled explanatory graphics. The MCP section is conceptual, not a live run. Rovo appears separately. The end-card QR code opens this Devpost project page, not a customer support portal.

