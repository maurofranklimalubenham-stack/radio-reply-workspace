# SupportPilot AI — Privacy Policy

Applies to the SupportPilot AI Forge app for Atlassian Jira Service Management.
Last updated: 4 December 2026 (version 5: Atlassian Rovo MCP).

SupportPilot AI ("the app") is developed and operated by Mauro Frank, an individual developer based in the United Kingdom ("we", "us"). This policy explains how the app handles data when it is installed on an Atlassian Cloud site.

## What the app accesses

When an agent opens a request, uses the SupportPilot Agent in Rovo, or connects an external MCP client, the app reads the following through Atlassian's Forge platform:

- the request's summary, description and reporter;
- the request's comments.

When an agent approves a reply, the app writes that reply to the request as a comment. When an external MCP client is connected, analysis results and proposed replies are returned to that authenticated client. The client and its AI provider may process this data under their own terms and privacy policy; this is a separate data flow from the in-app Forge LLM call.

## How data is processed

- The Forge app functions and its LLM call run on Atlassian infrastructure.
- To analyse a request in the app, it sends the request text (summary, description and the reporter's comments) and any grounding sources to **Claude Haiku through Atlassian's Forge LLMs API**. This model is hosted by Atlassian within Atlassian cloud. Atlassian's own terms and content moderation apply to that processing.
- If the AI is unavailable, the app analyses the request with built-in rules inside the Forge function instead.
- The app does not retain request content or AI output after analysis. For an MCP reply awaiting approval, the app temporarily stores the exact proposed reply, Jira request key, visibility, requesting and approving Atlassian account IDs, timestamps, and decision/publication status in Forge storage for 15 minutes. This is needed to show the exact text in the Jira panel and prevent changed, unauthorized or duplicate publication. Forge may retain expired records for up to 48 hours before deletion.
- When a reply is posted through the Rovo Agent, the app keeps one record in Forge storage for one hour: the confirmation token's signature, the request key and the time. It is used only to stop the same approval posting twice; Forge may retain the expired record for up to 48 hours before deletion.
- The app does not use the data to train any model, does not use cookies, tracking or analytics, and does not sell data. It returns request-derived results to an external MCP client only when an administrator has enabled those tools and an authenticated user invokes them.

## Your rights

The app's temporary Forge records are automatically removed after their retention period, subject to Forge's storage deletion window. Data returned to an external MCP client is also subject to that client's provider terms. You can disable MCP tools for the app installation or remove the app from your site's administration settings. Under UK GDPR you may contact us with any question about how the app processes personal data.

## Changes

If the app's data handling changes, we will update this policy before releasing that change and show the new date above.

## Contact

Mauro Frank, Market Harborough, United Kingdom
Email: mauro.frank.lima.lubenham@gmail.com
