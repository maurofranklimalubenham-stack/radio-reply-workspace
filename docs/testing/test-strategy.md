# SupportPilot AI — Test Strategy

**Status:** Current (VERIFIED)  
**Last updated:** 2026-12-11  
**Evidence:** `forge/src/*.test.ts`, `npm test` output (142 tests pass)

---

## Test suite summary

| File | Tests | Coverage area |
|---|---|---|
| `actions.test.ts` | 34 | Rovo two-step posting, MCP approval workflow, token security |
| `analysis.test.ts` | 40 | LLM pipeline, output validation, fallback, prompt injection |
| `grounding.test.ts` | 38 | Source retrieval, KB search, past-request filtering, privacy |
| `resolver.test.ts` | 13 | Panel resolver functions, permission checks |
| `mcp-approval.test.ts` | 6 | MCP approval state machine, concurrent claims |
| `mcp-approval-view.test.ts` | 11 | MCP approval response parser |
| **Total** | **142** | |

All 142 tests pass. Run with `cd forge && npm test`.

---

## Test framework

- **Runner:** Vitest 2.x
- **Mocking:** `vi.hoisted` + `vi.mock` for Forge modules (`@forge/api`, `@forge/kvs`, `@forge/llm`)
- **Fake implementations:** KVS mock simulates `FAIL_IF_EXISTS` semantics with a `Map`
- **Concurrency tests:** `Promise.all` with identical calls; fake timers for timeout scenarios

---

## Coverage matrix

### Forge app — automated tests

| Feature | Automated | Manual | Notes |
|---|---|---|---|
| Issue fetch (Jira API) | Mocked | — | Real API not called in tests |
| KB article search | Mocked | — | |
| Past-request search | Mocked | — | |
| Source filtering (public/internal, author/reporter) | ✓ (38 tests) | — | |
| LLM call | Mocked | — | |
| LLM output validation | ✓ (40 tests) | — | |
| Deterministic fallback | ✓ | — | |
| Moderation/refusal path | ✓ | — | |
| Prompt injection detection | ✓ | ✓ (IT-24) | Panel shows security notice |
| `escapeDelimiters` | ✓ | — | |
| `customerFirstName` | ✓ | — | |
| Panel analysis (end-to-end) | — | ✓ (IT-21, IT-22) | Live on test site |
| Panel posting — public reply | — | ✓ (IT-23, comment 10065) | `public: true` confirmed |
| Panel posting — internal note | — | ✓ (IT-22, comment 10064) | `public: false` confirmed |
| Internal note not visible to customer | — | ✓ (IT-21) | Customer account confirmed |
| "Approved by" line | — | ✓ (IT-23) | Portal screenshot |
| Apply triage | — | ✓ (IT-22, production 6.6.0) | Priority + label confirmed |
| Undo triage | — | ✓ (IT-22) | Reverted via API |
| Agent permission check (panel) | ✓ (13 tests) | — | Non-agent path: only automated |
| Agent permission check (Rovo) | ✓ | — | |
| Agent permission check (MCP) | ✓ | — | |
| Rovo two-step posting | ✓ (34 tests) | — | End-to-end NOT VERIFIED |
| Rovo token expiry | ✓ | — | |
| Rovo token user binding | ✓ | — | |
| Rovo atomic claim | ✓ | — | |
| MCP request-reply-approval | ✓ | — | End-to-end NOT VERIFIED |
| MCP panel approval | ✓ (resolver tests) | — | |
| MCP publish-approved-reply | ✓ | — | |
| MCP same-user enforcement | ✓ | — | |
| MCP concurrent publish | ✓ | — | |
| Duplicate post prevention | ✓ | — | |
| Visibility mismatch detection | ✓ | — | |
| Timeout handling | ✓ (fake timers) | — | |
| `OutcomeUnknownError` on write timeout | ✓ | — | |
| Non-agent sees explanation (panel) | ✓ (resolver) | — | Live: item 10 NOT VERIFIED |

---

## What is NOT covered by automated tests

| Gap | Risk | Notes |
|---|---|---|
| Real Jira API responses | Medium | All Jira calls are mocked |
| Real LLM responses | Medium | LLM is mocked |
| Real Forge KVS behaviour | Low | KVS is mocked with a Map |
| Rovo end-to-end | High (for bonus) | BLOCKED — Rovo not active on test site |
| MCP end-to-end | High (for bonus) | BLOCKED — no MCP client connected |
| Non-agent user (Jira licensed, not JSM agent) | Medium | Item 10 in closing-checklist.md |
| Real KB article retrieval | Medium | Item 8 in closing-checklist.md |
| Forge consent flow | Low | Manual only |

---

## Manual test evidence

Evidence is in `docs/publication-readiness-v10/`:

| Test | Evidence | Status |
|---|---|---|
| Public reply is public | Comment 10065, IT-23, `public: true` | VERIFIED |
| Internal note is internal | Comment 10064, IT-22, `public: false` | VERIFIED |
| Customer sees only public reply | IT-21, customer-only account | VERIFIED |
| "Approved by" line | IT-23 portal screenshot | VERIFIED |
| Apply triage + Undo | IT-22, production 6.6.0 | VERIFIED |
| Prompt injection notice | IT-24 | VERIFIED |
| Customer follow-up re-analysis | IT-21, comment 10070 | VERIFIED (partial) |

---

## Running the tests

```bash
cd forge
npm test
# Expected: 142 passed, 0 failed
```

For verbose output:
```bash
cd forge
npx vitest run --reporter=verbose
```

---

## Regression procedure

Before any deployment:
1. `npm run build` — type-check must pass
2. `npm run lint` — 0 errors
3. `npm test` — 142 tests pass
4. Manual smoke test on development site (panel loads, analysis runs, posting works)

---

## Related documents

- [Architecture overview](../architecture/overview.md)
- [Human approval](../architecture/human-approval.md)
- [Codegeist evaluation checklist](../codegeist/evaluation-checklist.md)
- [Closing checklist](../publication-readiness-v10/closing-checklist.md)
