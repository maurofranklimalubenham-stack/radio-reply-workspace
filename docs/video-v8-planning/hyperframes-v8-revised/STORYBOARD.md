# v8 storyboard and measured timing

Shot starts use local word timestamps aligned to the approved narration. Blocks 02 and 05 use the replacement ElevenLabs files; the other five clips are unchanged. Each next full-frame layer slides in from the right over 0.50 seconds within a 0.55-second overlap. Scene seams use the same push over 0.62 seconds within a 0.68-second overlap. The voiceover is continuous. Machine-aligned captions still need full human playback review.

| Scene | Time | Narration block | Visual progression |
|---|---:|---|---|
| 01  /  START WITH A PERSON | 00:00:00.000–00:00:29.206 | 01-intro-install | person first → request detail closeup → human first pass → admin install link → link types |
| 02  /  PORTAL TO JIRA | 00:00:28.526–00:00:58.123 | 02-portal-request | link illustration → portal handoff → portal form video → jira queue handoff → live jira request → live jira analysis |
| 03  /  ANALYSIS AND SOURCES | 00:00:57.443–00:01:52.484 | 03-analysis-sources | live jira analysis → architecture in jira → analysis guidance → rules fallback → live jira source → source relevance → source kind → source internal notes → source caution → source articles |
| 04  /  TRIAGE AND AUDIENCE | 00:01:51.804–00:02:26.051 | 04-triage-and-audience | triage intro → live jira triage applied → live jira triage undone → live jira audience → human approval gate → live jira approved → live portal public reply |
| 05  /  MCP AND ROVO | 00:02:25.371–00:03:09.597 | 05-mcp-rovo | mcp separation → mcp proposal → mcp approval → rovo step1 → rovo step2 → rovo success |
| 06  /  SECURITY AND PRIVACY | 00:03:08.917–00:03:53.561 | 06-security-privacy | live jira security → security data → manual review → privacy in jira → privacy external → privacy retention |
| 07  /  TRY SUPPORTPILOT | 00:03:52.881–00:04:24.712 | 07-close | closing flow → human control close → outro qr |

## Spoken-beat shot starts

- **00:00:00.000** — person first: Every support request starts with a person
- **00:00:03.260** — request detail closeup: An agent must understand the issue
- **00:00:09.300** — human first pass: SupportPilot helps with that first pass
- **00:00:16.820** — admin install link: A Jira site admin installs SupportPilot once
- **00:00:21.460** — link types: Customers use the team's existing service portal
- **00:00:28.526** — link illustration: The support team shares its existing service portal link
- **00:00:32.026** — portal handoff: SupportPilot does not send it; handoff is illustrative
- **00:00:36.026** — portal form video: Portal footage shows form entry; the submission is not shown
- **00:00:41.926** — jira queue handoff: A separate graphic explains the usual route into a Jira queue
- **00:00:46.326** — live jira request: An existing Jira test request about a dropping home connection
- **00:00:52.976** — live jira analysis: The agent opens SupportPilot Copilot from the app icon
- **00:00:57.443** — live jira analysis: The panel suggests likely intent
- **00:01:03.923** — architecture in jira: The app's configured model
- **00:01:10.323** — analysis guidance: Treat the analysis as guidance
- **00:01:14.523** — rules fallback: If the AI result cannot be used
- **00:01:20.563** — live jira source: Here's why this draft includes a source
- **00:01:22.983** — source relevance: In this example, SupportPilot cites a similar resolved request
- **00:01:31.643** — source kind: It is a past request, not a knowledge-base article
- **00:01:35.243** — source internal notes: Internal notes are excluded
- **00:01:37.743** — source caution: An eligible public answer may come from another customer's request
- **00:01:47.203** — source articles: Matching site articles may appear too
- **00:01:51.804** — triage intro: SupportPilot can suggest a priority and category
- **00:01:55.564** — live jira triage applied: Jira fields change only when the agent selects Apply triage
- **00:02:00.264** — live jira triage undone: The panel confirms the change
- **00:02:06.924** — live jira audience: The agent can edit the draft
- **00:02:16.024** — human approval gate: Nothing is posted until an agent chooses an action
- **00:02:18.964** — live jira approved: In this example, the agent approves a public reply
- **00:02:22.644** — live portal public reply: and the customer can see it in the portal
- **00:02:25.371** — mcp separation: External MCP is separate from the Jira panel and Rovo
- **00:02:30.071** — mcp proposal: Intended workflow: read-only analysis and a proposed reply
- **00:02:37.371** — mcp approval: The Jira agent reviews exact text and audience; no MCP run is shown
- **00:02:52.921** — rovo step1: Genuine redacted Rovo capture: review exact reply and audience
- **00:03:00.071** — rovo step2: Genuine redacted Rovo capture: second call with same request, text, audience, and token
- **00:03:06.171** — rovo success: Genuine redacted Rovo completion capture
- **00:03:08.917** — live jira security: A separate test request demonstrates the Security notice
- **00:03:13.037** — security data: SupportPilot treats instructions inside customer text as data
- **00:03:19.117** — manual review: If Atlassian content moderation blocks a request
- **00:03:25.117** — privacy in jira: Inside Jira, analysis uses Claude Haiku
- **00:03:30.497** — privacy external: With an external MCP client
- **00:03:41.697** — privacy retention: Forge temporarily stores the exact MCP reply
- **00:03:52.881** — closing flow: SupportPilot brings a customer request and useful context
- **00:03:58.821** — human control close: The agent stays in control
- **00:04:01.281** — outro qr: Scan the QR code for the Devpost project

Voice ends at **00:04:12.212**. The Devpost QR hold is silent for 12.500 seconds; the revised preview ends at **00:04:24.712** (4.41 minutes).

The active English SRT has **136 cues**. The MCP portion is explicitly illustrative; the Rovo captures are genuine redacted test-site material and remain distinct from MCP.
