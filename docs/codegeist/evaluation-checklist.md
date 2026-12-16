# SupportPilot AI — Codegeist 2026 Evaluation Checklist

**Status:** Current  
**Last updated:** 2026-12-11  
**Source:** Closing checklist (`docs/publication-readiness-v10/closing-checklist.md`), judging report

This document summarises the state of each evaluation criterion for Codegeist 2026 judges and reviewers. It does not replace the detailed evidence in the closing checklist.

---

## Submission status

| Item | Status | Evidence |
|---|---|---|
| Devpost submission | SUBMITTED | Closing checklist item 2 |
| Category | Apps for Business Teams | Devpost form |
| Bonus prize selected | Best app with Atlassian MCP | Devpost form |
| Installation link in submission | ✓ | README.md + Devpost |
| Demo video (< 5 min) | ✓ (2:32) | `youtu.be/VdxwCPJgTeE` |
| Production version | 6.7.0 | Closing checklist item 14 |

---

## Mandatory requirements

| Requirement | Status | Notes |
|---|---|---|
| Forge app using Atlassian product | PASS (INSPECTED) | `jira:issuePanel`, `rovo:agent`, `rovo:mcp` in manifest |
| Apps for Business Teams category | PASS | JSM support-agent workflow |
| Installation link accessible | PASS | In README and Devpost |
| Public demo video | PASS | `youtu.be/VdxwCPJgTeE` |
| Video under 5 minutes | PASS (2:32) | VERIFIED |
| Test instructions | PASS | README "How to test" section |

---

## Stage 2 criteria (20% each)

### Technological Implementation

| Claim | Status | Evidence |
|---|---|---|
| Forge app with issue panel, Rovo agent, MCP | INSPECTED | `forge/manifest.yml` |
| Claude Haiku via Forge LLMs API | INSPECTED | `analysis.ts:19`, `@forge/llm` |
| Real KB and past-request grounding | INSPECTED | `sources.ts`; live on test site |
| Output validation and fallback | TESTED | 142 tests pass |
| Prompt injection defence | TESTED + VERIFIED | IT-24 live test |
| Human approval on all paths | TESTED | 142 tests; live panel |
| Triage write-back with Undo | VERIFIED | IT-22, production 6.6.0 |
| Internal note vs public reply | VERIFIED | Comments 10064, 10065 |
| Rovo two-step token | TESTED | 34 tests; end-to-end NOT VERIFIED |
| MCP four-step approval | TESTED | 17 tests; end-to-end NOT VERIFIED |

### Design

| Claim | Status | Notes |
|---|---|---|
| Panel shows intent, urgency, sentiment | VERIFIED | Live screenshots |
| "Why this draft" with cited sources | VERIFIED | Live screenshots |
| Editable draft | VERIFIED | Live screenshots |
| Two posting buttons (public/internal) | VERIFIED | Live screenshots |
| Triage with Undo | VERIFIED | IT-22 |
| Security notice for prompt injection | VERIFIED | IT-24 |
| Non-agent explanation message | INSPECTED | `resolver.ts` + panel UI |
| MCP approval card in panel | INSPECTED | `index.tsx` |

### Potential Impact

| Claim | Status | Notes |
|---|---|---|
| Reduces agent time on reply drafting | INFERRED | No measured data |
| Grounded in site's own knowledge | VERIFIED | Live KB + past-request search |
| Human always approves | VERIFIED | All posting paths |
| Works on any JSM site, zero setup | VERIFIED | Installation link tested |

### Innovation / Idea

| Claim | Status | Notes |
|---|---|---|
| Grounded drafting with source citations | INSPECTED | `sources.ts` |
| Approval-gated MCP publication | INSPECTED | `mcp-approval.ts` |
| Rovo two-step with text integrity | INSPECTED | `confirm.ts` |
| Fail-closed moderation handling | INSPECTED | `analysis.ts` |

### Presentation

| Claim | Status | Notes |
|---|---|---|
| Main demo video shows panel flow | VERIFIED | `youtu.be/VdxwCPJgTeE` |
| Prompt injection demo | VERIFIED | Video 1:35–2:12 |
| Internal note path shown | NOT VERIFIED in video | Screenshot 5 in README |
| Rovo demo | NOT VERIFIED | Narration only at 2:31–2:34 |
| MCP demo | NOT VERIFIED | Not in video |

---

## Bonus prize: Best app with Atlassian MCP

| Requirement | Status | Notes |
|---|---|---|
| `rovo:mcp` module declared | INSPECTED | `manifest.yml:30-36` |
| Three MCP tools implemented | INSPECTED | `actions.ts`, `mcp-approval.ts` |
| Approval gate enforced | TESTED | 17 tests |
| End-to-end MCP operation | NOT VERIFIED | BLOCKED — no MCP client |
| MCP demo in video | NOT VERIFIED | Not recorded |

---

## Known gaps for judges

1. **Rovo end-to-end** — not demonstrated in video; BLOCKED by Rovo not being active on test site
2. **MCP end-to-end** — not demonstrated; BLOCKED by no compatible MCP client
3. **Non-agent user test** — item 10 in closing checklist; only automated tests
4. **KB search on a site with real articles** — item 8; test site had no KB articles

---

## Installation instructions for judges

See [README.md](../../README.md) — "How to test" section.

**Quick start:**
1. Open the installation link at the top of the [README](../../README.md) (the signed link; the bare `?product=jira` form answers "Invalid link")
2. Choose your JSM site and click Install
3. Create a service space and a request
4. Open the request and click the "A" icon (tooltip "SupportPilot Copilot")
5. Allow access when prompted
6. Review the analysis and approve a reply

---

## Related documents

- [Closing checklist](../publication-readiness-v10/closing-checklist.md)
- [Architecture overview](../architecture/overview.md)
- [Test strategy](../testing/test-strategy.md)
- [forge/README.md](../../forge/README.md)
