# Radio Reply Workspace

Build a completely NEW, standalone AI-powered customer support SaaS application named "SupportPilot AI". This is a fresh project created from scratch. Do not clone, remix, import, reference, or modify any existing project or repository. In particular, do not use or touch PocketMind AI / ai-mind-law.

PRODUCT GOAL
A polished customer-support workspace for small and medium businesses. Support agents manage incoming customer conversations, use AI to understand requests and draft grounded replies, consult a knowledge base, and escalate issues to a human or a Jira Service Management workflow in a later Atlassian Forge integration.

IMPORTANT COMPETITION CONTEXT
The eventual Codegeist 2026 submission must be a real Atlassian Forge app integrated with at least one Atlassian product/capability. This Lovable project is the new product UI/prototype and must be structured cleanly for a later Forge implementation/integration. Do not falsely claim that Forge, Jira, Confluence, Rovo, Atlassian MCP, or any external service is already connected. Provide clear integration seams/adapters and realistic demo mode until credentials and Forge modules are added.

DESIGN
Create a premium, calm, professional B2B SaaS interface. Light neutral background, deep navy/charcoal typography, restrained indigo/blue accent, subtle borders, clean spacing, excellent responsive behavior. Avoid loud gradients, excessive rounded cards, cartoon visuals, and generic landing-page styling. Use a compact app shell with left navigation, top bar, and responsive content. Make it feel like a real product used daily by support teams.

CORE EXPERIENCE
1. Dashboard overview with open conversations, waiting, resolved today, average first response time, customer satisfaction, and a small activity/volume chart.
2. Inbox with searchable/filterable conversation list, status/priority/channel/customer labels, unread indicators, and a conversation detail panel.
3. Conversation detail with message history, customer context, internal notes, assignment, priority/status controls, and reply composer.
4. AI Copilot panel that can summarize a conversation, classify intent and urgency, detect sentiment, suggest a response, and cite relevant knowledge-base articles. In demo mode use deterministic, clearly labelled sample AI outputs; never pretend a live model/API was called. Include actions to insert draft into composer, regenerate, and mark as helpful.
5. Knowledge base with searchable articles, categories, article detail, and create/edit article UI using seeded realistic support content.
6. Customers page with profile, contact details, plan, recent conversations, and customer health.
7. Analytics page with support volume, resolution time, channel breakdown, and satisfaction visualizations.
8. Settings page with workspace profile, team members, notification preferences, AI behavior/safety settings, and integrations status. Integrations should visibly show Atlassian/Jira Service Management and Confluence as "Not connected — setup required" with a clear future setup flow, not fake connectivity.

FUNCTIONALITY
- Use realistic seeded demo data and make navigation, filters, search, tabs, status changes, assignment, priority, message composer, internal notes, knowledge search, and AI copilot actions interactive.
- Persist demo changes locally where appropriate.
- Include empty, loading, and error states where useful.
- Make all primary buttons functional; no dead controls.
- Provide accessible labels, keyboard-friendly interactions, and responsive mobile layout.
- Use TypeScript, reusable components, clean separation of UI, domain models, demo data, and service adapters.
- Create a service layer interface for AI operations and Atlassian operations. The demo implementation must be explicitly labelled as demo/simulated. Do not hardcode secrets or call undocumented external APIs.
- Do not enable a database or external integrations automatically; build the first usable experience with safe local demo data.

POSITIONING
Tagline: "Resolve faster. Respond smarter."
Core differentiator: human-in-the-loop AI support that explains why it recommends a reply and shows the knowledge sources behind it, with explicit agent approval before sending or escalating.

STARTING SCREEN
Open on a complete, believable support dashboard rather than a marketing landing page. Include a compact workspace switcher and a visible "Demo workspace" indicator.

Deliver a coherent, high-quality first version with the dashboard, inbox/conversation detail, AI copilot, knowledge base, customers, analytics, and settings all connected through the app navigation.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://radio-reply-workspace.lovable.app

**Forge app (Jira Service Management)**: [Install on your Atlassian site](https://developer.atlassian.com/console/install/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7?product=jira)

**Codegeist 2026** submission — App ID `1cbc8ec6-d4e4-403e-a044-b137f10f2cf7`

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
