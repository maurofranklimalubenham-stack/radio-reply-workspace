# ADR-001: Use Atlassian Forge as the app platform

**Status:** Accepted  
**Date:** 2026-12-01 (inferred from first commit `38fb486`)  
**Evidence:** `forge/manifest.yml`, `forge/package.json`, CHANGELOG.md v0.2.0

---

## Context

SupportPilot AI needs to integrate with Jira Service Management to read requests, post comments, and access the knowledge base. The integration must work without requiring site admins to manage API keys, external servers, or separate accounts.

## Problem

Which platform should host the app logic and handle Atlassian authentication?

## Options considered

1. **Atlassian Forge** — serverless platform hosted by Atlassian; handles auth, scopes, and deployment
2. **Atlassian Connect** — traditional app framework requiring an external server
3. **External service with Jira API** — custom backend with OAuth credentials

## Decision

Use Atlassian Forge.

## Consequences

**Positive:**
- Zero-setup installation: no API keys, no external servers, no separate accounts
- Authentication handled by Atlassian; scopes declared in `manifest.yml`
- LLM access through `@forge/llm` (Atlassian-hosted Claude Haiku) — no external AI API calls
- KVS storage for token claims and MCP approvals without external database
- Eligible for Codegeist 2026 (Forge is the required platform)

**Negative:**
- 25-second resolver timeout limits LLM call budget
- Forge runtime constraints (no arbitrary npm packages, no persistent server)
- Deployment requires Forge CLI and Atlassian developer account
- Forge LLM billing is to the developer's account, not the installing site

## Notes

The web prototype in `src/` is a separate Lovable-built demo with no Forge runtime. It is not part of the submission.
