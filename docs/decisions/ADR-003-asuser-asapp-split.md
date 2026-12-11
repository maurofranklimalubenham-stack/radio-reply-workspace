# ADR-003: Read as user, write as app

**Status:** Accepted  
**Date:** 2026-12-02 (commit `b54a724` — "migrate all Jira API calls from asApp() to asUser()")  
**Evidence:** `forge/src/jira.ts` (`readAs()`, `writeAs()`), CHANGELOG.md v9.0.0

---

## Context

Forge apps can make Jira API calls as the signed-in user (`asUser()`) or as the app itself (`asApp()`). The choice affects what data is visible and who is recorded as the author of writes.

## Problem

Which identity should be used for reads and writes?

## Options considered

1. **All calls as app** — simple, but agents see data they shouldn't; writes are attributed to the app
2. **All calls as user** — reads respect agent permissions; writes are attributed to the agent
3. **Reads as user, writes as app** — reads respect permissions; writes are attributed to "SupportPilot AI"

## Decision

Reads use `asUser()`. Writes use `asApp()`.

The `asUser()` → `asApp()` fallback applies only when there is no user context (Rovo path). A 401/403 from `asUser()` does not trigger the fallback.

KB and past-request searches use `asUser()` only. They return empty results on the Rovo path (no fallback to `asApp()`).

## Consequences

**Positive:**
- Agents only see requests and knowledge base articles they have permission to see
- Comments are authored by "SupportPilot AI", not by the agent's personal account
- The approving agent's name is recorded in the comment body, not as the Jira author
- Consistent with Atlassian's recommended pattern for Forge apps

**Negative:**
- Rovo path has limited grounding (no KB or past-request sources)
- Requires careful handling of the `asUser()` fallback to avoid silent permission escalation

## Implementation

```typescript
async function readAs() {
  try { return api.asUser(); }
  catch { return api.asApp(); } // Rovo path: no user context
}
function writeAs() { return api.asApp(); }
```

Source: `forge/src/jira.ts`
