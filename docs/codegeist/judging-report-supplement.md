# SupportPilot AI — Judging Report Supplement

**Status:** Current  
**Date:** 2026-12-11  
**Purpose:** Traceable supplement to the local judging report

---

## Context

The file `SupportPilot AI — Atlassian Codegeist 2026 judging report.md` at the repository root is excluded from Git tracking by `.gitignore` (pattern `*judging report.md`). This means:

- The file exists locally but does not appear in `git diff` or `git status`
- Changes to it are not versioned
- The file cannot be referenced by commit SHA

This supplement is a versioned document in `docs/` that records the key findings from that report and any corrections made during documentation audits.

---

## Original report summary

The judging report was produced by an external reviewer based on:
- Public Devpost submission
- Public GitHub repository at commit `17eec59`
- Two YouTube videos
- Local checks in a disposable clone

**Overall score estimate:** 6.8/10 (middle-to-upper middle, possibly top 25%)

**Test count at time of report:** 110 tests (now 142 — see correction below)

---

## Corrections recorded during documentation audit (2026-12-11)

### Test count

The report stated "110 tests". The current test suite has **142 tests** across 6 files.

| File | Tests |
|---|---|
| `actions.test.ts` | 34 |
| `analysis.test.ts` | 40 |
| `grounding.test.ts` | 38 |
| `resolver.test.ts` | 13 |
| `mcp-approval.test.ts` | 6 |
| `mcp-approval-view.test.ts` | 11 |
| **Total** | **142** |

Evidence: `cd forge && npm test` — 142 passed, 0 failed (VERIFIED 2026-12-11).

The increase from 110 to 142 reflects tests added in versions 9.1.0 through 9.6.0 (see CHANGELOG.md).

---

## Key findings from the report (preserved)

### Issue 1: Internal note visibility (highest severity)

The report noted team-supplied evidence that comment `10020` was posted as `public: true` after "Post as internal note". This was fixed in commit `17eec59` (PR #11, `forge/fix-internal-note-visibility`, 2026-12-04).

**Current status:** VERIFIED fixed. Comment `10064` on IT-22 confirmed `public: false` and `jsdPublic: false`. Customer-only account confirmed internal note not visible in portal. (Evidence: `docs/publication-readiness-v10/closing-checklist.md`, item 5)

### Issue 2: Installation link in Devpost

The report noted the installation link was not clearly present in the live Devpost submission.

**Current status:** VERIFIED resolved. Closing checklist item 2 confirms the link is in the Devpost form (checked 2026-12-10).

### Issue 3: Video link discrepancy

The report noted different video IDs in Devpost (`RewIS6fVUaw`) and README (`w1fqgxu2aj0`).

**Current status:** The current README links `VdxwCPJgTeE` (2:32 demo video). Devpost links the same video. (Closing checklist item 1)

### Issue 4: Rovo and MCP not demonstrated end-to-end

**Current status:** BLOCKED. Rovo not active on test site. No MCP client connected. (Closing checklist items 12, 13)

### Issue 5: Past-request grounding includes other customers' text

**Current status:** Documented limitation. See `forge/README.md` "Honest scope" and [security model](../security/security-model.md).

### Issue 6: "No data leaves Atlassian cloud" claim

**Current status:** The claim was qualified in the README and PRIVACY.md to note that external MCP clients are a separate data flow. The video does not make the unqualified claim.

### Issue 7: npm vulnerabilities (17 reported)

**Current status:** NOT REMEDIATED. Requires `npm audit` and compatibility testing. Low risk for Forge runtime (dependencies are bundled, not exposed to the internet).

### Issue 8: Lint warning

**Current status:** Known. `forge/src/frontend/index.tsx:118:7` — `react-refresh/only-export-components`. Non-blocking; CI passes.

---

## Score breakdown (from report, preserved)

| Criterion | Score | Notes |
|---|---|---|
| Technological Implementation | 7/10 | Held down by unresolved visibility incident (now fixed) |
| Design | 7/10 | Visibility confirmation could be stronger |
| Potential Impact | 7/10 | No measured outcomes |
| Innovation / Idea | 6/10 | Execution and safety discipline over novel category |
| Presentation | 7/10 | Internal note and Rovo/MCP not demonstrated |
| **Weighted overall** | **6.8/10** | Estimate only |

---

## Note on this document

This supplement does not replace the original judging report. It provides a versioned, Git-tracked record of the report's key findings and subsequent corrections. The original report file remains at the repository root for local reference.
