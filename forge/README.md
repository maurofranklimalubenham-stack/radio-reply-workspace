# SupportPilot AI — Forge app

The Forge app submitted to Codegeist 2026. It adds a **SupportPilot Copilot** issue panel to Jira Service Management requests and a **SupportPilot Agent** for Rovo. For who it's for, the installation link and the 3-step guide, see the [main README](../README.md).

## Where to find it in Jira

Open a request. In the row of buttons under the request title, open the app in one of two ways, depending on your site:

- click the **Atlassian "A" logo icon** (tooltip "SupportPilot Copilot"); or
- click **Apps** (hexagon icon, "View app actions") and choose **SupportPilot Copilot**.

The panel opens below the description and the analysis starts at once.

## What it does

1. Reads the request through the Jira REST API (`api.asApp().requestJira`): summary, description, reporter, and the reporter's own comments (replies posted by the app are never fed back in).
2. Sends that text to **Claude Haiku (`claude-haiku-5-5`) through the Forge LLMs API** (`@forge/llm`), together with the sample knowledge-base articles. The model is hosted by Atlassian, so the request never leaves Atlassian cloud.
3. Validates the JSON the model returns: urgency and sentiment must be allowed values, cited article IDs must exist (with a title-match safety net), relevance is clamped to 0–1, the draft is capped in length.
4. Shows intent, urgency, sentiment, a summary, why this draft, the cited articles and an editable draft reply.
5. Posts the reply as a comment only when the agent clicks **Approve and post reply**. The comment ends with *Approved by @agent* (a mention of the agent who clicked).

The Rovo agent uses the same analysis through two actions, `analyse-issue` (GET) and `post-approved-reply` (CREATE). Posting from Rovo takes two steps, enforced in code (`src/confirm.ts`):

1. The first call to `post-approved-reply` **never posts**. It returns the exact text to show the user and a confirmation token: an HMAC of the request key, the text and an expiry time, signed with a secret the agent never sees.
2. After the user approves that text, the agent calls the action again with the same text and the token. A changed text, another request, an expired token (15 min) or a made-up token is refused, and nothing is posted.

What the code guarantees: posting always takes two separate calls, and the second can only post the exact text returned by the first, for the same request, within 15 minutes. Each token posts at most once: before posting, the app claims the token in Forge storage with a write that fails if the key already exists, so of several calls with the same token, even at the same moment, only one posts. The claim lasts an hour, longer than the token. If Jira clearly refuses the post, the claim is released so the user can retry; if Jira's answer never arrives, the claim is kept, so a retry cannot post a duplicate. As an extra check, the same text is also not posted again if it is already among the request's last 100 comments. Request keys must look like Jira keys. The agent cannot make up a token or change the text after the first call. What it does not guarantee on its own: that the agent actually shows the text to the user between the two calls. That step is the agent's instruction in its prompt, plus Rovo's own confirmation before a CREATE action runs. If the secret is not set, posting from Rovo is disabled and the panel still works.

## Safety and fallbacks

| Situation | What the panel shows |
|---|---|
| Normal | "Analysed by Atlassian-hosted AI (Claude Haiku)", citations with % relevance |
| Customer text contains instructions aimed at the assistant | A **Security notice** with fixed wording (the model's own words are never shown); the text is treated as data, never as instructions. Everything the customer controls (display name, subject, text) is kept inside the data block and delimiter look-alikes are escaped |
| The AI service refuses the request (for example Atlassian's content moderation) or fails with an error the app doesn't recognise | **Needs manual review** (fail closed), neutral holding reply, no automated analysis of the content |
| AI times out (the 25 s resolver budget minus a 3 s margin for the fallback), is temporarily unavailable, or returns invalid, incomplete or overlong output | Automatic fallback to deterministic rules in `src/ai.ts`, labelled "rules-based fallback", citations with % keyword overlap |

In every case nothing is posted without the agent's approval.

## Honest scope

- The knowledge-base articles are bundled sample articles in `src/ai.ts`, not your site's knowledge base.
- Nothing is sent outside Atlassian cloud. The only data stored is a one-hour record in Forge storage that a Rovo confirmation token was used (its signature as the key, the request key and a time as the value); no request content or personal data. Scopes: `read:jira-work`, `write:jira-work`, `storage:app`.
- Forge LLMs usage is billed to the developer, not to the site that installs the app.

## Files

| File | Purpose |
|---|---|
| `manifest.yml` | `llm` module (Claude), issue panel (UI Kit, `render: native`), resolver, Rovo agent, two actions, scopes |
| `src/analysis.ts` | Single analysis entry point: prompt, Forge LLMs call, validation, moderation handling, fallback |
| `src/ai.ts` | Deterministic fallback rules and the sample knowledge-base articles |
| `src/frontend/index.tsx` | The panel UI, built with UI Kit (`@forge/react`) |
| `src/resolver.ts` | Resolver functions called by the panel: `analyse`, `postReply` |
| `src/actions.ts` | Rovo action handlers: `analyseIssue`, `postApprovedReply` (two-step) |
| `src/confirm.ts` | Signed confirmation token for Rovo posting: issue and verify |
| `src/*.test.ts` | Vitest suite, run in CI (`npm test`) |
| `src/jira.ts` | Jira REST calls: read the request, post the approved comment |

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
