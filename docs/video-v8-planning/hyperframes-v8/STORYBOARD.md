# v8 storyboard and measured timing

Shot starts use local word timestamps aligned to the unchanged narration files. Each transition starts on the next spoken beat. The next full-frame layer slides in from the right over 0.50 seconds, pushing the previous shot within a 0.55-second overlap. Scene seams use the same horizontal push over 0.62 seconds within a 0.68-second overlap. Voiceover remains continuous. Timings are machine-aligned and still need human playback review.

| Scene | Time | Narration block | Visual progression |
|---|---:|---|---|
| 01  /  START WITH A PERSON | 00:00:00.000–00:00:29.206 | 01-intro-install | person first → request detail closeup → human first pass → admin install link → link types |
| 02  /  PORTAL TO JIRA | 00:00:28.526–00:00:56.112 | 02-portal-request | link illustration → portal handoff → portal form video → jira queue handoff → live jira request → live jira analysis |
| 03  /  ANALYSIS AND SOURCES | 00:00:55.432–00:01:50.473 | 03-analysis-sources | live jira analysis → architecture in jira → analysis guidance → rules fallback → live jira source → source relevance → source kind → source internal notes → source caution → source articles |
| 04  /  TRIAGE AND AUDIENCE | 00:01:49.793–00:02:24.040 | 04-triage-and-audience | triage intro → live jira triage applied → live jira triage undone → live jira audience → human approval gate → live jira approved → live portal public reply |
| 05  /  MCP AND ROVO | 00:02:23.360–00:02:54.969 | 05-mcp-rovo | mcp separation → mcp proposal → mcp approval → rovo step1 → rovo step2 → rovo success (MCP is explicitly illustrative; Rovo is a separate genuine test-site capture.) |
| 06  /  SECURITY AND PRIVACY | 00:02:54.289–00:03:38.933 | 06-security-privacy | live jira security → security data → manual review → privacy in jira → privacy external → privacy retention |
| 07  /  TRY SUPPORTPILOT | 00:03:38.253–00:04:10.083 | 07-close | closing flow → human control close → outro qr |

## Spoken-beat shot starts

- "00:00:00.000" — person first: Every support request starts with a person
- "00:00:03.260" — request detail closeup: An agent must understand the issue
- "00:00:09.300" — human first pass: SupportPilot helps with that first pass
- "00:00:16.820" — admin install link: A Jira site admin installs SupportPilot once
- "00:00:21.460" — link types: Customers use the team's existing service portal
- "00:00:28.526" — link illustration: The support team shares its service portal link
- "00:00:31.926" — portal handoff: This handoff is an illustration
- "00:00:36.646" — portal form video: The customer opens the portal
- "00:00:41.646" — jira queue handoff: Jira routes it to the support queue
- "00:00:44.146" — live jira request: Here, a customer reports a home connection
- "00:00:49.306" — live jira analysis: We follow that request into Jira
- "00:00:55.432" — live jira analysis: The panel suggests likely intent
- "00:01:01.912" — architecture in jira: The app's configured model
- "00:01:08.312" — analysis guidance: Treat the analysis as guidance
- "00:01:12.512" — rules fallback: If the AI result cannot be used
- "00:01:18.552" — live jira source: Here's why this draft includes a source
- "00:01:20.972" — source relevance: In this example, SupportPilot cites a similar resolved request
- "00:01:29.632" — source kind: It is a past request, not a knowledge-base article
- "00:01:33.232" — source internal notes: Internal notes are excluded
- "00:01:35.732" — source caution: An eligible public answer may come from another customer's request
- "00:01:45.192" — source articles: Matching site articles may appear too
- "00:01:49.793" — triage intro: SupportPilot can suggest a priority and category
- "00:01:53.553" — live jira triage applied: Jira fields change only when the agent selects Apply triage
- "00:01:58.253" — live jira triage undone: The panel confirms the change
- "00:02:04.913" — live jira audience: The agent can edit the draft
- "00:02:14.013" — human approval gate: Nothing is posted until an agent chooses an action
- "00:02:16.953" — live jira approved: In this example, the agent approves a public reply
- "00:02:20.633" — live portal public reply: and the customer can see it in the portal
- "00:02:23.360" — mcp separation: The external MCP workflow is separate
- "00:02:29.940" — mcp proposal: A connected client can request read-only analysis
- "00:02:35.160" — mcp approval: Before publication, a Jira agent must review
- "00:02:42.140" — rovo step1: Rovo is a separate integration
- "00:02:47.500" — rovo step2: Posting needs a second call
- "00:02:50.200" — rovo success: same request, text, audience, and approval token
- "00:02:54.289" — live jira security: A separate test request demonstrates the Security notice
- "00:02:58.409" — security data: SupportPilot treats instructions inside customer text as data
- "00:03:04.489" — manual review: If Atlassian content moderation blocks a request
- "00:03:10.489" — privacy in jira: Inside Jira, analysis uses Claude Haiku
- "00:03:15.869" — privacy external: With an external MCP client
- "00:03:27.069" — privacy retention: Forge temporarily stores the exact MCP reply
- "00:03:38.253" — closing flow: SupportPilot brings a customer request and useful context
- "00:03:44.193" — human control close: The agent stays in control
- "00:03:46.653" — outro qr: Scan the QR code for the Devpost project

Voice ends at "00:03:57.583". The QR hold is silent for 12.500 seconds; the review preview ends at "00:04:10.083" (4.17 minutes).
