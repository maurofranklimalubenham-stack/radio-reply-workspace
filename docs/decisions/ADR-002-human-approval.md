# ADR-002: Require human approval before every post

**Status:** Accepted  
**Date:** 2026-12-01 (inferred from initial design; enforced in all posting paths)  
**Evidence:** `forge/src/resolver.ts`, `forge/src/actions.ts`, `forge/REVIEW_GUIDELINES.md`

---

## Context

SupportPilot AI generates draft replies using an AI model. AI-generated text can be incorrect, inappropriate, or incomplete. Support agents are responsible for the replies sent to customers.

## Problem

Should the app be allowed to post replies automatically, or must a human always approve?

## Options considered

1. **Automatic posting** — the app posts the AI draft immediately after analysis
2. **Human approval required** — nothing is posted until an agent explicitly approves
3. **Configurable** — site admins can choose between automatic and manual

## Decision

Human approval is always required. There is no configuration option to enable automatic posting.

## Consequences

**Positive:**
- Agents review every reply before it reaches customers
- Incorrect or inappropriate AI output is caught before posting
- Every posted comment records the approving agent's name
- Aligns with responsible AI deployment principles

**Negative:**
- Adds a step to the agent's workflow
- Rovo and MCP paths require two or four steps respectively

## Enforcement

This decision is enforced in code, not just by convention:
- Panel: `postReply` resolver requires a button click; no automatic invocation
- Rovo: `post-approved-reply` requires a second call with a valid token
- MCP: `publish-approved-reply` requires panel approval by a JSM agent

The `forge/REVIEW_GUIDELINES.md` states: "Nothing is posted to Jira without an explicit agent action."
