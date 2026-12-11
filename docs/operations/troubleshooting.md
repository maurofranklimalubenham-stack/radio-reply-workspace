# SupportPilot AI — Troubleshooting Guide

**Status:** Current (INSPECTED)  
**Last updated:** 2026-12-11  
**Audience:** Developers and site admins

---

## Panel issues

### Panel shows "Allow access" on every open

**Cause:** A scope in `manifest.yml` was added or changed, and `forge install --upgrade` has not been run, or the agent has not consented yet.

**Fix:**
1. Confirm the scope is listed in `manifest.yml`
2. Run `forge install --upgrade --confirm-scopes` for the affected environment
3. Open the panel once and click "Allow access"

If the prompt persists after these steps, check `forge logs` for `NeedsAuthenticationError` to identify which call is failing.

---

### Panel shows "SupportPilot is for Jira Service Management agents"

**Cause:** The signed-in user does not have `SERVICEDESK_AGENT` and `ADD_COMMENTS` permissions on this request.

**Fix:** Ask the site admin to add the user as an agent of the service space (product access to Jira Service Management + project role in the service space).

Being a site admin is not sufficient on its own.

---

### Panel shows "Jira could not identify the current user"

**Cause:** The Forge context did not include an `accountId`. This can happen if the session expired.

**Fix:** Sign out and sign back in to Jira, then reload the request.

---

### Panel shows "Needs manual review"

**Cause:** Atlassian's content moderation blocked the request, or the LLM returned an unrecognised error.

**Behaviour:** This is intentional (fail-closed). The panel offers a neutral holding reply. The agent can edit and approve it.

**Not a bug.** If this happens on a normal request, check `forge logs` for the error message.

---

### Panel shows "AI unavailable: rules-based fallback"

**Cause:** The LLM timed out, was temporarily unavailable, or returned invalid/truncated output.

**Behaviour:** The deterministic rules fallback ran. The analysis is labelled "rules-based fallback". Citations show keyword overlap percentages.

**Not a bug.** If this happens frequently, check `forge logs` for LLM timeout patterns.

---

### "Approve and reply" button does nothing / shows error

**Cause:** Jira API error, timeout, or the reply was already posted.

**Behaviour:** The panel keeps the edited draft. Clicking again is safe — the duplicate check prevents double-posting.

**Fix:** Check `forge logs` for the error. If the reply was already posted, the panel will say so.

---

### Triage shows wrong priority after "Apply triage"

**Cause:** The suggested priority was lower than the current priority. The app never lowers an existing higher priority.

**Behaviour:** The panel message says "Priority kept at X (suggested Y — not lowered)."

**Not a bug.**

---

## Rovo issues

### Rovo posting returns "Posting from Rovo is disabled"

**Cause:** `SUPPORTPILOT_CONFIRM_SECRET` is not set in the Forge environment.

**Fix:**
```bash
forge variables set --encrypt SUPPORTPILOT_CONFIRM_SECRET
forge deploy
```

---

### Rovo posting returns "The confirmation token has expired"

**Cause:** More than 15 minutes elapsed between step 1 and step 2.

**Fix:** Call `post-approved-reply` without a token to get a new token and start again.

---

### Rovo posting returns "The reply text, request, visibility or user does not match"

**Cause:** The text, request key, visibility, or Rovo user changed between step 1 and step 2.

**Fix:** Call `post-approved-reply` without a token to get a new token for the current text.

---

### Rovo posting returns "approval_status_unknown"

**Cause:** Forge KVS threw an error that was not a key conflict. The post may or may not have happened.

**Fix:** Check the Jira request's comments before retrying. If the reply is there, do not retry.

---

## MCP issues

### MCP tool returns "Atlassian could not identify the MCP user"

**Cause:** The MCP client is not authenticated with Atlassian OAuth, or the user context is missing.

**Fix:** Reconnect the MCP client with valid Atlassian OAuth credentials.

---

### MCP tool returns "There is already an active SupportPilot approval for this request"

**Cause:** A previous `request-reply-approval` call created an approval that is still pending or approved.

**Fix:** Open the Jira request panel and approve or reject the existing approval, then request a new one.

---

### MCP `publish-approved-reply` returns "publication_unknown"

**Cause:** Jira did not confirm the post (timeout or 5xx). The approval claim is kept.

**Fix:** Check the Jira request's comments. If the reply is there, do not retry. If not, contact support — the approval is locked.

---

## Deployment issues

### `forge install --upgrade` fails with scope error

**Cause:** A new scope was added to `manifest.yml` but the upgrade was not run with `--confirm-scopes`.

**Fix:**
```bash
forge install --upgrade --confirm-scopes
```

---

### `forge deploy` fails with "MAJOR_VERSION_RULE"

**Cause:** A major version bump requires explicit approval.

**Fix:**
```bash
forge deploy --approve MAJOR_VERSION_RULE
```

---

## Diagnostic commands

```bash
# Check installed versions
forge install list

# Stream development logs
forge logs

# Stream production logs
forge logs -e production

# Run tests
cd forge && npm test

# Type-check
cd forge && npm run build

# Lint
cd forge && npm run lint
```

---

## Known issues

| Issue | Status | Notes |
|---|---|---|
| Rovo not active on test site | BLOCKED | Requires Rovo activation (cost) |
| MCP end-to-end not tested | BLOCKED | Requires compatible MCP client and admin enablement |
| Non-agent user test (item 10) | PENDING | Requires a Jira-licensed user without JSM agent access |
| KB search on empty site returns samples | By design | Labelled as samples in the panel |
| npm audit reports 17 vulnerabilities | PENDING | Requires `npm audit` and compatibility testing |
| Lint warning in `index.tsx:118` | Known | `react-refresh/only-export-components` — non-blocking |

---

## Related documents

- [Development setup](../development/setup.md)
- [Forge deployment](../development/forge-deployment.md)
- [Test strategy](../testing/test-strategy.md)
- [Closing checklist](../publication-readiness-v10/closing-checklist.md)
