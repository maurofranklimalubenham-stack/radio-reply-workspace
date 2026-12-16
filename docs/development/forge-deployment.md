# SupportPilot AI — Forge Deployment

**Status:** Current (INSPECTED)  
**Last updated:** 2026-12-11  
**Audience:** Developers deploying or maintaining the Forge app

---

## Environments

The Forge app has two environments:

| Environment | Purpose | Production version (as of 2026-12-10) |
|---|---|---|
| `development` | Testing and development | 10.3.0 (VERIFIED — closing-checklist.md) |
| `production` | Live installs for judges and users | 6.7.0 (VERIFIED — closing-checklist.md) |

---

## Deployment workflow

### First-time setup

```bash
cd forge
npm install
forge login

# Set the signing secret for each environment
forge variables set --encrypt SUPPORTPILOT_CONFIRM_SECRET
forge variables set --encrypt -e production SUPPORTPILOT_CONFIRM_SECRET
```

### Deploy to development

```bash
cd forge
forge deploy
```

### Deploy to production

```bash
cd forge
forge deploy -e production
```

### First install on a new site

```bash
forge install
# Prompts for site URL and environment
```

### Upgrade existing install (after deploy)

```bash
forge install --upgrade --confirm-scopes
# For production:
forge install --upgrade -e production --confirm-scopes
```

`--confirm-scopes` is required when `permissions.scopes` changed. Without it, the upgrade may fail silently.

---

## After a scope change

Any change to `permissions.scopes` in `manifest.yml` requires:

1. `forge deploy` (or `forge deploy -e production`)
2. `forge install --upgrade --confirm-scopes` on each affected environment
3. Each agent must consent once in the panel before testing

If the panel keeps asking for consent after these steps, check in this order:
1. Is the scope listed in `manifest.yml`?
2. Did `forge install --upgrade` complete for this environment?
3. Which call raises `NeedsAuthenticationError` in `forge logs`?

Change code only after those checks point to it.

---

## Verifying the installed version

```bash
forge install list
```

This lists all sites where the app is installed and their current version.

To verify the deployed version matches the source:
```bash
git log --oneline -1
# Compare the commit SHA with what was deployed
```

---

## Checking logs

```bash
# Development logs
forge logs

# Production logs
forge logs -e production
```

Logs include resolver calls, LLM response times, source retrieval results, and any errors.

---

## Manifest structure (INSPECTED)

Key sections of `forge/manifest.yml`:

```yaml
app:
  id: ari:cloud:ecosystem::app/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7
  runtime:
    name: nodejs22.x

modules:
  llm:
    - key: llm-app
      model: [claude]

  jira:issuePanel:
    - key: supportpilot-copilot-panel
      render: native
      resolver: { function: resolver }

  rovo:agent:
    - key: supportpilot-rovo-agent
      actions: [analyse-issue, post-approved-reply]

  rovo:mcp:
    - key: supportpilot-mcp
      tools: [analyse-issue, request-reply-approval, publish-approved-reply]

  action: [...]   # 4 actions
  function: [...]  # 5 functions

permissions:
  scopes:
    - read:jira-work
    - write:servicedesk-request
    - write:issue:jira
    - read:comment:jira
    - read:comment.property:jira
    - read:group:jira
    - read:project:jira
    - read:project-role:jira
    - read:user:jira
    - read:avatar:jira
    - read:servicedesk-request
    - read:knowledgebase:jira-service-management
    - storage:app
```

`write:jira-work` is NOT used. The granular scopes above replace it.

---

## Scope rationale

| Scope | Why needed |
|---|---|
| `read:jira-work` | Read issues, comments, editmeta |
| `write:servicedesk-request` | Post JSM comments with explicit `public` field |
| `write:issue:jira` | Edit priority and labels (triage) |
| `read:comment:jira` | Read comments for analysis and duplicate checks |
| `read:comment.property:jira` | Read legacy `sd.public.comment` properties |
| `read:group:jira`, `read:project:jira`, `read:project-role:jira`, `read:user:jira`, `read:avatar:jira` | Required by Jira OpenAPI spec for `POST .../comment` with granular write scopes |
| `read:servicedesk-request` | Read JSM service desk metadata |
| `read:knowledgebase:jira-service-management` | Search KB articles with `asUser()` |
| `storage:app` | Forge KVS for token claims and MCP approvals |

---

## Installation link

The public installation link for judges and users is the signed link at the top of the repository [README](../../README.md), copied from Developer Console → Distribution. The bare form `https://developer.atlassian.com/console/install/<app-id>?product=jira`, without `signature=`, answers "Invalid link" (checked on 2026-12-16). Generating a new link in the Developer Console revokes the previous one, so do not regenerate it while the submission is being judged.

---

## Known issues

- After `forge install --upgrade`, agents must consent once in the panel before the new scopes take effect. The panel shows "Allow access" — this is expected.
- The first time an agent opens the panel on a new site, a pop-up asks for consent. If nothing happens when clicking, allow pop-ups for the Atlassian site and click again.
- Rovo posting requires `SUPPORTPILOT_CONFIRM_SECRET` to be set in the target environment. If not set, step 1 returns an error message.

---

## Related documents

- [Development setup](setup.md)
- [Troubleshooting](../operations/troubleshooting.md)
- [forge/README.md](../../forge/README.md)
