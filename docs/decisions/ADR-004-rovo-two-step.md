# ADR-004: Two-step HMAC token for Rovo posting

**Status:** Accepted  
**Date:** 2026-12-01 (commit `eb0a154` — "two-step signed confirmation for Rovo posting")  
**Evidence:** `forge/src/confirm.ts`, `forge/src/actions.ts`, CHANGELOG.md v4.1.0, v9.6.0

---

## Context

The Rovo Agent can call `post-approved-reply` to post a comment to Jira. Without a confirmation mechanism, the agent could post immediately after analysis without showing the text to the user.

## Problem

How do we ensure the Rovo agent shows the exact text to the user before posting, and that the posted text matches what was shown?

## Options considered

1. **Single-step posting** — agent posts immediately; relies on agent instructions only
2. **Two-step with session state** — first call stores text in KVS; second call retrieves and posts
3. **Two-step with HMAC token** — first call returns a signed token; second call verifies and posts

## Decision

Two-step HMAC token.

Step 1: `post-approved-reply` without a token returns the exact text and a signed token. Nothing is posted.

Step 2: `post-approved-reply` with the token, the same text, the same visibility, and the same Rovo user posts the reply.

The token is HMAC-SHA256 over `JSON.stringify([issueKey, expiresAt, body, visibility, accountId])`.

## Consequences

**Positive:**
- The posted text is cryptographically bound to the text shown in step 1
- The token is bound to the Rovo user — another user cannot reuse it
- The visibility is signed — an approved internal note cannot become a public reply
- Each token can only be used once (atomic KVS claim)
- The secret is never exposed to the agent

**Negative:**
- The token does not prove a human clicked approve — the agent could call step 2 immediately. Human approval comes from the agent's instructions and Rovo's confirmation UI.
- Requires `SUPPORTPILOT_CONFIRM_SECRET` to be set in each Forge environment
- 15-minute expiry may require restarting the flow

## Revision (2026-12-08, v9.6.0)

The token was extended to include the Rovo user's `accountId`. A token issued in one user's session cannot be used in another user's session. `post-approved-reply` refuses both steps when Forge gives no signed-in user.

Source: commit `80389a90` — "fix(rovo): bind the confirmation token to the approving user"
