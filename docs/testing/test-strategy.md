# SupportPilot AI — Test Strategy

**Status:** INSPECTED; historical automated and live results linked below

**Last updated:** 2026-12-16

**Evidence:** `forge/src/*.test.ts` and the [16 December E2E report](../e2e-final-2026-12-16/FINAL-E2E-REPORT.md)

---

## Test suite summary

| File | Coverage area |
|---|---|
| `actions.test.ts` | Rovo two-step posting, MCP approval workflow, token security |
| `analysis.test.ts` | LLM pipeline, output validation, fallback, prompt injection |
| `grounding.test.ts` | Source retrieval, KB search, past-request filtering, privacy |
| `resolver.test.ts` | Panel resolver functions, permission checks |
| `mcp-approval.test.ts` | MCP approval state machine, concurrent claims |
| `mcp-approval-view.test.ts` | MCP approval response parser |
| `panel-phase.test.ts` | Panel state transitions |
| `publication-error.test.ts` | Publication error handling |

The [E2E report](../e2e-final-2026-12-16/FINAL-E2E-REPORT.md#5-automated-tests) records **183 passing tests in 8 files** on 2026-12-16. This is a historical run, not a result of this documentation update. The earlier 142-test result was recorded on 2026-12-11.

Automated tests exercise mocked components and logic. Manual checks use real site interactions; an end-to-end run connects multiple steps on a real site. Neither category establishes that every scenario or installation has been tested.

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
| Source filtering (public/internal, author/reporter) | ✓ | — | |
| LLM call | Mocked | — | |
| LLM output validation | ✓ | — | |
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
| Agent permission check (panel) | ✓ | — | Non-agent path: only automated |
| Agent permission check (Rovo) | ✓ | — | |
| Agent permission check (MCP) | ✓ | — | |
| Rovo two-step posting | ✓ | ✓ | ITS-6267: analysis, confirmation and internal publication; replay returned `already_posted`. Cross-user rejection and judge-site availability NOT VERIFIED. |
| Rovo token expiry | ✓ | — | |
| Rovo token user binding | ✓ | — | |
| Rovo atomic claim | ✓ | — | |
| MCP request-reply-approval | ✓ | ✓ | IT-25: separate live MCP approval and internal publication; see the E2E report. |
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
| Rovo cross-user rejection and judge-site availability | Medium | NOT VERIFIED; the ITS-6267 live test used one agent on a different site. |
| MCP client and pending-approval screenshots | Low | BLOCKED / not captured in the IT-25 run; the separate MCP workflow was tested live. |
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
# Compare the result with the dated historical run above.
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
3. `npm test` — all current tests pass
4. Manual smoke test on development site (panel loads, analysis runs, posting works)

---

## Related documents

- [Architecture overview](../architecture/overview.md)
- [Human approval](../architecture/human-approval.md)
- [Codegeist evaluation checklist](../codegeist/evaluation-checklist.md)
- [Closing checklist](../publication-readiness-v10/closing-checklist.md)
