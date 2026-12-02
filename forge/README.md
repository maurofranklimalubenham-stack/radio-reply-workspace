# SupportPilot AI — Forge app

The Forge app submitted to Codegeist 2026. It adds a **SupportPilot Copilot** issue panel to Jira Service Management requests and a **SupportPilot Agent** for Rovo. For who it's for, the installation link and the 3-step guide, see the [main README](../README.md).

## Where to find it in Jira

Open a request. In the row of buttons under the request title, open the app in one of two ways, depending on your site:

- click the **Atlassian "A" logo icon** (tooltip "SupportPilot Copilot"); or
- click **Apps** (hexagon icon, "View app actions") and choose **SupportPilot Copilot**.

The panel opens below the description and the analysis starts at once.

## What it does

1. Reads the request through the Jira REST API (`api.asApp().requestJira`): summary, description, reporter, and the reporter's own comments (replies posted by the app are never fed back in).
2. Finds what the reply should be based on, with no setup (`src/sources.ts`), in this order:
   1. **Knowledge base** articles from the site's Jira Service Management knowledge base, searched with the request's summary and key terms (up to 5; `GET /rest/servicedeskapi/knowledgebase/article`);
   2. up to 3 **similar resolved requests** in the same project (`statusCategory = Done` and a text search), using each one's last comment as the answer that was given;
   3. the built-in **sample articles**, only if the site returned nothing, and always labelled as samples.

   Both real searches run in parallel with a 4-second limit each; a source that fails or is too slow is skipped.

3. Sends the request and those sources to **Claude Haiku (`claude-haiku-5-5`) through the Forge LLMs API** (`@forge/llm`). Sources are passed as data with stable IDs (`kb1`, `pr1`, `k1`), and the model is told to base the draft only on them and never to reuse another customer's personal details from a past request. The model is hosted by Atlassian, so the request never leaves Atlassian cloud.
4. Validates the JSON the model returns: urgency and sentiment must be allowed values, a citation must be one of the sources actually retrieved (with a title-match safety net), relevance is clamped to 0–1, the draft is capped in length.
5. Shows intent, urgency, sentiment, a summary, why this draft, each source with its type (Knowledge base / Past request / Sample) as a link to the article or request, and an editable draft.
6. **Apply triage** (only when clicked): sets the suggested priority (low → Low, medium → Medium, high → High, urgent → Highest) and adds a `supportpilot-<intent>` label. The panel says what changed and offers **Undo**, which restores the previous priority and removes the label only if the app added it.
7. Posts only when the agent chooses: **Post as internal note** (only agents see it) or **Approve and reply to customer**. Visibility is set with the Jira Service Management comment property `sd.public.comment`. The comment ends with _Approved by @agent_, and the panel says which kind was posted.

The Rovo agent uses the same analysis through two actions, `analyse-issue` (GET) and `post-approved-reply` (CREATE). Posting from Rovo takes two steps, enforced in code (`src/confirm.ts`):

1. The first call to `post-approved-reply` **never posts**. It needs a `visibility` (`internal` or `public`) and returns the exact text to show the user and a confirmation token: an HMAC of the request key, the text, the visibility and an expiry time, signed with a secret the agent never sees.
2. After the user approves that text, the agent calls the action again with the same text, the same visibility and the token. A changed text, a changed visibility (an approved internal note cannot become a customer reply), another request, an expired token (15 min) or a made-up token is refused, and nothing is posted.

What the code guarantees: posting always takes two separate calls, and the second can only post the exact text returned by the first, for the same request, within 15 minutes. Each token posts at most once: before posting, the app claims the token in Forge storage with a write that fails if the key already exists, so of several calls with the same token, even at the same moment, only one posts. The claim lasts an hour, longer than the token. If Jira clearly refuses the post, the claim is released so the user can retry; if Jira's answer never arrives, the claim is kept, so a retry cannot post a duplicate. Request keys must look like Jira keys. The agent cannot make up a token or change the text after the first call. What it does not guarantee on its own: that the agent actually shows the text to the user between the two calls. That step is the agent's instruction in its prompt, plus Rovo's own confirmation before a CREATE action runs. If the secret is not set, posting from Rovo is disabled and the panel still works.

## Safety and fallbacks

| Situation                                                                                                                                                  | What the panel shows                                                                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Normal                                                                                                                                                     | "Analysed by Atlassian-hosted AI (Claude Haiku)", sources with their type and % relevance                                                                                                                                                                                |
| No knowledge base article or similar request found                                                                                                         | Sample articles, with a notice that they are samples to check against your own policies                                                                                                                                                                                  |
| Customer text contains instructions aimed at the assistant                                                                                                 | A **Security notice** with fixed wording (the model's own words are never shown); the text is treated as data, never as instructions. Everything the customer controls (display name, subject, text) is kept inside the data block and delimiter look-alikes are escaped |
| The AI service refuses the request (for example Atlassian's content moderation) or fails with an error the app doesn't recognise                           | **Needs manual review** (fail closed), neutral holding reply, no automated analysis of the content                                                                                                                                                                       |
| AI times out (the 25 s resolver budget minus a 3 s margin for the fallback), is temporarily unavailable, or returns invalid, incomplete or overlong output | Automatic fallback to deterministic rules in `src/ai.ts`, labelled "rules-based fallback", citations with % keyword overlap                                                                                                                                              |

In every case nothing is posted without the agent's approval.

## Honest scope

- Knowledge base search covers all the site's service desks: the documented endpoint has no per-desk filter. Article text is the excerpt the API returns, not the full Confluence page.
- If the site has no knowledge base articles or similar resolved requests, the bundled sample articles in `src/ai.ts` are used and labelled as samples.
- The app acts as the app user (`asApp`): an agent who can open the panel can apply triage or post, even without edit rights of their own.
- Nothing is sent outside Atlassian cloud. The only data stored is a one-hour record in Forge storage that a Rovo confirmation token was used (its signature as the key, the request key and a time as the value); no request content or personal data. Scopes: `read:jira-work`, `write:jira-work`, `read:servicedesk-request` (knowledge base), `storage:app`.
- Forge LLMs usage is billed to the developer, not to the site that installs the app.

## Files

| File                     | Purpose                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `manifest.yml`           | `llm` module (Claude), issue panel (UI Kit, `render: native`), resolver, Rovo agent, two actions, scopes |
| `src/analysis.ts`        | Single analysis entry point: prompt, Forge LLMs call, validation, moderation handling, fallback          |
| `src/sources.ts`         | Finds the sources: knowledge base, similar resolved requests, sample articles                            |
| `src/ai.ts`              | Deterministic fallback rules and the sample knowledge-base articles                                      |
| `src/frontend/index.tsx` | The panel UI, built with UI Kit (`@forge/react`)                                                         |
| `src/resolver.ts`        | Resolver functions called by the panel: `analyse`, `postReply`, `applyTriage`, `undoTriage`              |
| `src/actions.ts`         | Rovo action handlers: `analyseIssue`, `postApprovedReply` (two-step)                                     |
| `src/confirm.ts`         | Signed confirmation token for Rovo posting: issue and verify                                             |
| `src/*.test.ts`          | Vitest suite, run in CI (`npm test`)                                                                     |
| `src/jira.ts`            | Jira REST calls: read the request, post the approved comment (internal or public), apply and undo triage |

## Develop and deploy

```bash
cd forge
npm install
forge deploy                    # development environment
forge deploy -e production      # production, used by the installation link
forge install --upgrade -e production
```

Rovo posting needs a signing secret in each environment (once; at least 16 characters, keep it private):

```bash
forge variables set --encrypt SUPPORTPILOT_CONFIRM_SECRET <random-secret>
forge variables set --encrypt -e production SUPPORTPILOT_CONFIRM_SECRET <random-secret>
```

Deploy again after setting it.

Test every change in development before deploying to production.
