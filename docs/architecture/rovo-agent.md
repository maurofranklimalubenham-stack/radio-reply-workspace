# SupportPilot AI — Rovo Agent

**Status:** INSPECTED; live validation PARTIAL

**Last updated:** 2026-12-16

**Evidence:** `forge/src/actions.ts`, `forge/src/confirm.ts`, `forge/manifest.yml`, [E2E report](../e2e-final-2026-12-16/FINAL-E2E-REPORT.md#f--rovo)

---

## Overview

The SupportPilot Agent is a Rovo agent that allows JSM agents to analyse requests and post approved replies from Rovo chat. It uses the same analysis pipeline as the issue panel but enforces a mandatory two-step confirmation before posting.

**Live test:** On 2026-12-16, the Rovo flow was tested on ITS-6267 at `one-atlas-igij`, production 6.9.0: analysis, approval and publication of an internal note, followed by a same-token replay returning `already_posted` without a duplicate. The [E2E report](../e2e-final-2026-12-16/FINAL-E2E-REPORT.md#f--rovo) records the evidence and its limits. This is separate from MCP; item 12 of the [closing checklist](../publication-readiness-v10/closing-checklist.md) remains partial.

---

## Manifest declaration (INSPECTED)

```yaml
rovo:agent:
  - key: supportpilot-rovo-agent
    name: SupportPilot Agent
    actions:
      - analyse-issue
      - post-approved-reply
```

The agent prompt is loaded from `resources/agent-prompt.txt`.

---

## Actions

### analyse-issue (GET)

Reads and analyses a JSM request. Uses the same `analyseRequest()` function as the panel.

**Input:**
```
issueKey: string  # e.g. "NS-1"
```

**Output:** `AnalysisResult` — intent, urgency, sentiment, summary, reasoning, draft, citations, flags.

**Auth:** Runs as the Rovo user (`principal.accountId`). Falls back to `asApp()` for Jira reads when no user context is available. KB and past-request searches use `asUser()` only; they return empty results on the Rovo path (no user context).

### post-approved-reply (CREATE) — two-step

Posting from Rovo requires two separate calls. This is enforced in code, not just by convention.

**Step 1 — No token:**

```
issueKey:  string   # Jira request key
body:      string   # Proposed reply text
visibility: "internal" | "public"
# confirmationToken: omitted
```

Returns:
```json
{
  "status": "confirmation_required",
  "posted": false,
  "replyToConfirm": "<exact text>",
  "confirmationToken": "<signed token>",
  "message": "Nothing was posted. Show the user this exact text..."
}
```

**Step 2 — With token:**

```
issueKey:          string
body:              string   # Must match step 1 exactly
visibility:        string   # Must match step 1 exactly
confirmationToken: string   # Token from step 1
```

Returns:
```json
{
  "status": "posted",
  "posted": true,
  "visibility": "internal" | "public"
}
```

---

## Confirmation token design (INSPECTED)

The token is an HMAC-SHA256 signature over:
```
JSON.stringify([issueKey, expiresAt, body, visibility, accountId])
```

Format: `{expiresAt}.{64-hex-chars}`

**What the token guarantees:**
- The text posted is exactly the text shown in step 1
- The request key cannot change between steps
- The visibility cannot change (an approved internal note cannot become a public reply)
- The token is bound to the Rovo user's `accountId` — another user cannot reuse it
- The token expires after 15 minutes
- Each token can only be used once (atomic KVS claim)

**What the token does NOT guarantee:**
- That a human actually clicked "approve" — the agent could call step 2 immediately after step 1. Human approval comes from the agent's instructions and Rovo's own confirmation UI before a CREATE action runs.

Source: `forge/src/confirm.ts`, comment at line 1–22.

**Secret requirement:** The `SUPPORTPILOT_CONFIRM_SECRET` environment variable must be set (min 16 characters) in each Forge environment. If not set, step 1 returns an error and Rovo posting is disabled. The panel still works.

---

## Atomic token claim (INSPECTED)

Before posting in step 2, the action claims the token in Forge KVS with `keyPolicy: "FAIL_IF_EXISTS"`. This means:

- Of several concurrent calls with the same token, exactly one posts
- A replayed token after a successful post returns `already_posted`
- On a definite Jira 4xx failure, the claim is released so the user can retry
- On a 5xx, timeout, or network error, the claim is kept to prevent duplicate posting
- If KVS itself fails (not a key conflict), returns `approval_status_unknown` and posts nothing

Source: `claimToken()` in `forge/src/actions.ts`.

---

## Permission check (INSPECTED)

Before posting (step 2), the action calls `currentUserCanApproveReply()` which checks:
- `SERVICEDESK_AGENT` permission
- `ADD_COMMENTS` permission

This check uses `asUser()` and never falls back to `asApp()`. If the Rovo user is not a JSM agent with comment permission, posting is refused.

---

## Error responses

| Status | Meaning |
|---|---|
| `confirmation_required` | Step 1 complete; show text to user and ask for approval |
| `posted` | Reply posted successfully |
| `already_posted` | The token was already claimed or a matching reply was found; check the request if publication is uncertain |
| `refused` | Invalid input, expired token, wrong user, or permission denied |
| `approval_status_unknown` | KVS error; check the request before retrying |

---

## Tests (TESTED)

The two-step flow has automated coverage in `forge/src/actions.test.ts`:

- Step 1 never posts and returns token
- Step 2 posts with valid token
- Refuses changed text
- Refuses different request key
- Refuses different visibility
- Refuses token from another user
- Refuses both steps without signed-in user
- Refuses expired token
- Refuses forged token
- Atomic claim: exactly one of two concurrent calls posts
- Replayed token refused after success
- 4xx releases claim; retry works
- 5xx keeps claim; retry refused
- KVS failure returns `approval_status_unknown`
- Internal note posted with `public: false`
- Public reply posted with `public: true`
- Visibility mismatch refused

---

## Known limitations

- **NOT VERIFIED:** rejection of a token presented by another user; the live test used only the approving agent.
- **NOT VERIFIED:** Rovo availability on the judge site; the successful live test used `one-atlas-igij`.
- KB and past-request searches return empty on the Rovo path (no user context). Sample articles are used and labelled as such.
- The agent prompt in `resources/agent-prompt.txt` instructs the agent on the two-step flow. One successful live run does not establish that the Rovo runtime will behave identically in all cases.

---

## Related documents

- [Architecture overview](overview.md)
- [Human approval](human-approval.md)
- [ADR-004: Rovo two-step token](../decisions/ADR-004-rovo-two-step.md)
- [forge/README.md](../../forge/README.md)
