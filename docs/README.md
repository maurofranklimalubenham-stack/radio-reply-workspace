# SupportPilot AI — Documentation Index

**Status:** Current as of 2026-12-11  
**Audience:** Developers, reviewers, Codegeist 2026 judges

This index covers all documentation in the repository. The installed Forge app is in `forge/`. The web prototype in `src/` is a separate, unconnected demo.

---

## Quick navigation

| Need | Go to |
|---|---|
| Install and test the app | [README.md](../README.md) |
| Understand the architecture | [architecture/overview.md](architecture/overview.md) |
| Set up a development environment | [development/setup.md](development/setup.md) |
| Deploy to Forge | [development/forge-deployment.md](development/forge-deployment.md) |
| Understand the AI pipeline | [architecture/ai-pipeline.md](architecture/ai-pipeline.md) |
| Understand Rovo Agent | [architecture/rovo-agent.md](architecture/rovo-agent.md) |
| Understand MCP tools | [architecture/mcp-tools.md](architecture/mcp-tools.md) |
| Understand human approval | [architecture/human-approval.md](architecture/human-approval.md) |
| Security and privacy | [security/security-model.md](security/security-model.md) |
| Test strategy and coverage | [testing/test-strategy.md](testing/test-strategy.md) |
| Troubleshoot problems | [operations/troubleshooting.md](operations/troubleshooting.md) |
| Architectural decisions | [decisions/](decisions/) |
| Codegeist 2026 evaluation | [codegeist/evaluation-checklist.md](codegeist/evaluation-checklist.md) |
| Version history | [../CHANGELOG.md](../CHANGELOG.md) |

---

## Document map

### Root documents

| File | Purpose |
|---|---|
| [README.md](../README.md) | Product overview, installation, test instructions for judges |
| [CHANGELOG.md](../CHANGELOG.md) | Version history with evidence |
| [PRIVACY.md](../PRIVACY.md) | Privacy policy (data handling, storage, MCP data flows) |
| [TERMS.md](../TERMS.md) | Terms of service |
| [AGENTS.md](../AGENTS.md) | Rules for AI agents working in this repository |

### Forge app (`forge/`)

| File | Purpose |
|---|---|
| [forge/README.md](../forge/README.md) | Forge architecture, modules, scopes, deployment |
| [forge/REVIEW_GUIDELINES.md](../forge/REVIEW_GUIDELINES.md) | Code review rules (human and CodeRabbit) |

### Architecture

| File | Purpose |
|---|---|
| [architecture/overview.md](architecture/overview.md) | System architecture, components, data flows |
| [architecture/ai-pipeline.md](architecture/ai-pipeline.md) | LLM pipeline, grounding, validation, fallback |
| [architecture/rovo-agent.md](architecture/rovo-agent.md) | Rovo Agent design, two-step posting, token security |
| [architecture/mcp-tools.md](architecture/mcp-tools.md) | MCP tools, approval state machine, contracts |
| [architecture/human-approval.md](architecture/human-approval.md) | Approval flows, states, transitions, guarantees |

### Development

| File | Purpose |
|---|---|
| [development/setup.md](development/setup.md) | Prerequisites, environment setup, local development |
| [development/forge-deployment.md](development/forge-deployment.md) | Forge deploy, install, upgrade, verification |

### Security

| File | Purpose |
|---|---|
| [security/security-model.md](security/security-model.md) | Threat model, data flows, controls, known risks |

### Testing

| File | Purpose |
|---|---|
| [testing/test-strategy.md](testing/test-strategy.md) | Test strategy, coverage matrix, manual validation |

### Operations

| File | Purpose |
|---|---|
| [operations/troubleshooting.md](operations/troubleshooting.md) | Known issues, diagnostics, FAQ |

### Architectural decisions

| File | Decision |
|---|---|
| [decisions/ADR-001-forge-platform.md](decisions/ADR-001-forge-platform.md) | Use Atlassian Forge as the app platform |
| [decisions/ADR-002-human-approval.md](decisions/ADR-002-human-approval.md) | Require human approval before every post |
| [decisions/ADR-003-asuser-asapp-split.md](decisions/ADR-003-asuser-asapp-split.md) | Read as user, write as app |
| [decisions/ADR-004-rovo-two-step.md](decisions/ADR-004-rovo-two-step.md) | Two-step HMAC token for Rovo posting |
| [decisions/ADR-005-mcp-approval-gate.md](decisions/ADR-005-mcp-approval-gate.md) | Four-step MCP approval with panel gate |

### Codegeist 2026

| File | Purpose |
|---|---|
| [codegeist/evaluation-checklist.md](codegeist/evaluation-checklist.md) | Judging criteria, evidence, status |

### Historical / planning

| Directory | Contents |
|---|---|
| [video-v8-planning/](video-v8-planning/) | Video production planning and narration (historical) |
| [publication-readiness-v9/](publication-readiness-v9/) | v9 publication readiness review (historical) |
| [publication-readiness-v10/](publication-readiness-v10/) | v10 publication readiness review and evidence |
| [onboarding-design/](onboarding-design/) | Onboarding design proposal and review |
| [screenshots/](screenshots/) | Evidence screenshots from test sites |

---

## Classification key

Throughout this documentation, claims are classified as:

- **VERIFIED** — confirmed by execution or direct evidence
- **TESTED** — validated by an identified automated or manual test
- **INSPECTED** — confirmed by code or configuration analysis
- **INFERRED** — probable conclusion, not directly proven
- **NOT VERIFIED** — insufficient evidence
- **BLOCKED** — depends on external access or action
