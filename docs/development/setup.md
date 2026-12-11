# SupportPilot AI — Development Setup

**Status:** Current (INSPECTED)  
**Last updated:** 2026-12-11  
**Audience:** Developers setting up the project locally

---

## Repository structure

```
radio-reply-workspace/
├── forge/          # Atlassian Forge app (submitted to Codegeist 2026)
└── src/            # Web prototype (demo only, not connected to Jira)
```

These are two independent sub-projects with separate `package.json` files and separate test suites.

---

## Prerequisites

### For the Forge app (`forge/`)

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 22.x | Matches Forge runtime (`nodejs22.x`) |
| npm | Bundled with Node 22 | Used for `forge/` dependencies |
| Atlassian Forge CLI | Latest | `npm install -g @forge/cli` |
| Atlassian developer account | — | Free at [developer.atlassian.com](https://developer.atlassian.com) |
| Jira Service Management Cloud site | — | Free at [go.atlassian.com/cloud-dev](https://go.atlassian.com/cloud-dev) |

### For the web prototype (`src/`)

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 20+ | CI uses Node 20 for the web app |
| npm or bun | — | Both work; `bun.lock` is present |

---

## Forge app setup

### 1. Install dependencies

```bash
cd forge
npm install
```

### 2. Authenticate with Forge CLI

```bash
forge login
```

Follow the browser prompt to authenticate with your Atlassian account.

### 3. Type-check

```bash
npm run build
# Runs: tsc --noEmit
```

### 4. Lint

```bash
npm run lint
# Runs: eslint src
```

Expected: 0 errors, 1 warning (`react-refresh/only-export-components` in `index.tsx` — known, non-blocking).

### 5. Run tests

```bash
npm test
# Runs: vitest run
```

Expected: 142 tests pass, 0 fail, across 6 test files.

### 6. Set the signing secret (required for Rovo posting)

```bash
forge variables set --encrypt SUPPORTPILOT_CONFIRM_SECRET
# Forge prompts for the value securely — do not pass it as an argument
```

Minimum 16 characters. Keep it private. Without this, Rovo posting is disabled; the panel still works.

### 7. Deploy to development environment

```bash
forge deploy
```

### 8. Install on a Jira site

```bash
forge install
# First install on a new site
```

For subsequent deploys:
```bash
forge install --upgrade --confirm-scopes
```

---

## Web prototype setup

```bash
# From repository root
npm install   # or: bun install
npm run dev   # Starts Vite dev server
npm test      # Runs Vitest
npm run lint  # ESLint
npm run format # Prettier
```

The prototype has no Jira connection and no Forge runtime. It uses hard-coded sample data from `src/mock/scenarios.ts`.

---

## Environment variables

### Forge app

| Variable | Required | Purpose |
|---|---|---|
| `SUPPORTPILOT_CONFIRM_SECRET` | For Rovo posting | HMAC signing secret for confirmation tokens |

Set with `forge variables set --encrypt`. Never pass as a shell argument or commit to the repository.

### Web prototype

No environment variables required for local development.

---

## Available commands

### Forge app (`forge/`)

| Command | What it does |
|---|---|
| `npm run build` | TypeScript type-check (`tsc --noEmit`) |
| `npm run lint` | ESLint |
| `npm test` | Vitest (142 tests) |
| `forge deploy` | Deploy to development environment |
| `forge deploy -e production` | Deploy to production environment |
| `forge install` | First install on a new site |
| `forge install --upgrade --confirm-scopes` | Upgrade existing install |
| `forge logs` | Stream development logs |
| `forge logs -e production` | Stream production logs |
| `forge variables set --encrypt VAR` | Set an encrypted environment variable |

### Web prototype (root)

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build |
| `npm test` | Vitest |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

---

## CI/CD

GitHub Actions runs on push and pull request to `main`:

**Job: `forge-app`** (Node 22)
1. `npm ci`
2. `npm run build` (type-check)
3. `npm run lint`
4. `npm test`

**Job: `web-app`** (Node 20)
1. `npm ci`
2. `npm run build -- --mode development`
3. `npm test -- --run`

Source: `.github/workflows/ci.yml`

---

## Code style

- TypeScript strict mode in both sub-projects
- Prettier: `printWidth: 100`, `semi: true`, `singleQuote: false`, `trailingComma: "all"`
- ESLint 9 flat config
- `camelCase` for functions/variables, `PascalCase` for types/components, `SCREAMING_SNAKE_CASE` for module-level constants

See `.prettierrc` and `forge/eslint.config.js`.

---

## Related documents

- [Forge deployment](forge-deployment.md)
- [Architecture overview](../architecture/overview.md)
- [Test strategy](../testing/test-strategy.md)
