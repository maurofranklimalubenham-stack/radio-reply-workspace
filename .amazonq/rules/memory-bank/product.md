# SupportPilot AI — Product Overview

## Purpose & Value Proposition

SupportPilot AI is an AI copilot for Jira Service Management (JSM) agents. It reads a customer support request, drafts a grounded reply using the site's own knowledge base and resolved requests, and posts nothing until a human agent explicitly approves it. Built on Atlassian Forge for Codegeist 2026 (category: Apps for Business Teams).

Key value: zero-setup AI assistance inside JSM — no external API keys, no separate accounts, no data leaving Atlassian cloud.

## Key Features

- **AI-powered analysis**: intent, urgency, sentiment, summary for every request
- **Grounded drafts**: replies cite knowledge base articles and similar resolved requests from the same site; falls back to built-in sample articles when the site has none
- **Human-in-the-loop**: nothing is posted until an agent clicks Approve; every posted reply ends with "Approved by @agent"
- **Dual posting modes**: reply to customer (public) or internal note (agents only)
- **Triage**: suggests priority and adds a `supportpilot-<category>` label; never lowers an existing higher priority; Undo reverts it
- **Security notice**: customer text treated strictly as data; prompt-injection attempts are flagged, not executed
- **Content moderation fallback**: if Atlassian blocks a request, the app marks it "Needs manual review" and offers a neutral holding reply
- **Deterministic fallback**: if the AI is unavailable or returns an invalid response, the panel falls back to rule-based logic and labels the mode
- **Rovo agent integration**: agents can invoke SupportPilot from Rovo chat; posting requires a two-step signed-token confirmation to prevent accidental or duplicate posts
- **Limited data storage**: the only persisted data is a record that a Rovo confirmation token was used (request key + timestamp), preventing replay attacks. It has a one-hour TTL; Forge may retain it for up to 48 hours after expiry before deleting it.

## Target Users

| User | Role |
|---|---|
| Support agents | Use the copilot panel inside every JSM request, every day |
| Jira site admin | Installs the app once from the Atlassian Marketplace link; no further setup |
| Customers | Never interact with the app; only receive the agent-approved reply |

## Use Cases

1. **Drafting replies**: agent opens a request → copilot analyses it → agent reviews/edits draft → approves → reply posted
2. **Triage**: agent clicks "Apply triage" to set priority and label; can undo
3. **Rovo chat**: agent asks the Rovo agent to analyse a request and draft a reply; approves via confirmation code
4. **Prompt-injection safety**: malicious instructions in customer text are surfaced as a security notice, not acted upon

## Scope Boundaries

- Knowledge base search returns the excerpt the JSM API provides, not the full Confluence page
- The web prototype (`src/`) is a separate Lovable-built dashboard with sample data; it is **not** connected to Jira and is not part of the installed app
- AI model: Claude Haiku hosted by Atlassian via the Forge LLMs API
