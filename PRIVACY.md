# SupportPilot AI — Privacy Policy

Applies to the SupportPilot AI Forge app for Atlassian Jira Service Management.
Last updated: 1 December 2026 (version 4: Atlassian-hosted AI).

SupportPilot AI ("the app") is developed and operated by Mauro Frank, an individual developer based in the United Kingdom ("we", "us"). This policy explains how the app handles data when it is installed on an Atlassian Cloud site.

## What the app accesses

When an agent opens a request or uses the SupportPilot Agent in Rovo, the app reads the following through Atlassian's Forge platform:

- the request's summary, description and reporter;
- the request's comments.

When an agent approves a reply, the app writes that reply to the request as a comment.

## How data is processed

- All processing runs on Atlassian infrastructure, inside Atlassian's Forge runtime.
- To analyse a request, the app sends the request text (summary, description and the reporter's comments) and the app's built-in sample help articles to **Claude Haiku through Atlassian's Forge LLMs API**. This model is hosted by Atlassian within Atlassian cloud; the app calls no AI service or other service outside Atlassian. Atlassian's own terms and its content moderation apply to that processing.
- If the AI is unavailable, the app analyses the request with built-in rules inside the Forge function instead.
- The app does not store or cache request content, AI output, personal data or Atlassian account IDs. Request text is held in memory only while the analysis runs, then discarded.
- When a reply is posted through Rovo, the app keeps one record in Atlassian's Forge storage for one hour: the confirmation token's signature, the request key and the time. It is used only to stop the same approval posting twice, and is deleted automatically.
- The app does not use the data to train any model, does not use cookies, tracking or analytics, and does not sell or share data.

## Your rights

Because the app keeps no copy of your data, all data stays in your Atlassian site and is governed by your agreement with Atlassian. You can remove the app at any time from your site's administration settings. Under UK GDPR you may contact us with any question about how the app processes personal data.

## Changes

If the app's data handling changes, for example if a service outside Atlassian cloud is added, we will update this policy before releasing that change and show the new date above.

## Contact

Mauro Frank, Market Harborough, United Kingdom
Email: mauro.frank.lima.lubenham@gmail.com
