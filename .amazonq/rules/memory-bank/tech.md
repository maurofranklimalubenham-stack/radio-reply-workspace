# SupportPilot AI — Technology Stack

## Two Independent Sub-Projects

| | Forge App (`forge/`) | Web Prototype (`src/`) |
|---|---|---|
| **Runtime** | Atlassian Forge (Node.js 22.x) | TanStack Start (SSR, Node server) |
| **Language** | TypeScript 5.8, strict mode | TypeScript 5.8, strict mode |
| **UI framework** | Forge UI Kit (`@forge/react` 12.x) | React 19 + shadcn/ui + Radix UI |
| **Styling** | Forge UI Kit components only | Tailwind CSS 4.x |
| **Build** | `tsc --noEmit` (type-check only; Forge CLI bundles) | Vite 8 via `@lovable.dev/vite-tanstack-config` |
| **Test runner** | Vitest 2.x | Vitest 4.x |
| **Linter** | ESLint 9 (flat config) + Prettier | ESLint 9 (flat config) + Prettier |

## Forge App Dependencies

### Runtime (`@forge/*`)
- `@forge/api` ^8.5.1 — Jira REST calls, `asUser()` / `asApp()` contexts
- `@forge/bridge` ^7.4.0 — frontend ↔ resolver bridge
- `@forge/kvs` ^2.1.3 — Forge key-value storage (token claim)
- `@forge/llm` ^1.1.0 — Atlassian-hosted LLM API (Claude Haiku)
- `@forge/react` ^12.6.0 — UI Kit components for the panel
- `@forge/resolver` ^2.0.2 — resolver function registration

### AI Model
- `claude-haiku-5-5` via Forge LLMs API (Atlassian-hosted; no external API calls)

## Web Prototype Dependencies (key)
- `@tanstack/react-router` 1.170.42 + `@tanstack/react-start` 1.168.61
- `@tanstack/react-query` ^5.101.1
- `react` ^19.2.0
- `tailwindcss` ^4.3.5
- `zod` ^4.6.7
- `recharts` ^2.15.4
- `react-hook-form` ^7.71.2 + `@hookform/resolvers` ^5.2.2
- `lucide-react` ^0.575.0
- `sonner` ^2.0.7 (toasts)
- Full shadcn/ui component set (Radix UI primitives)

## TypeScript Configuration

### Forge (`forge/tsconfig.json`)
```json
{
  "target": "ES2020",
  "module": "ES2020",
  "moduleResolution": "bundler",
  "strict": true,
  "jsx": "react-jsx",
  "lib": ["ES2022", "DOM"]
}
```

### Prettier (shared, root `.prettierrc`)
```json
{
  "printWidth": 100,
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all"
}
```

## Development Commands

### Forge App
```bash
cd forge
npm install
npm run build          # tsc --noEmit (type-check)
npm run lint           # eslint src
npm test               # vitest run

# Set each signing secret before deploying its matching environment.
# Both commands prompt securely for the value; never pass the secret as an argument.
forge variables set --encrypt SUPPORTPILOT_CONFIRM_SECRET
forge deploy                          # deploy development with its variable
forge install          # first install on a new site
forge install --upgrade --confirm-scopes  # subsequent deploys on an existing install

forge variables set --encrypt -e production SUPPORTPILOT_CONFIRM_SECRET
forge deploy -e production            # deploy production with its variable
forge install --upgrade -e production --confirm-scopes
```

### Web Prototype (root)
```bash
npm install   # or: bun install
npm run dev   # vite dev
npm run build # vite build
npm test      # vitest run
npm run lint  # eslint .
npm run format # prettier --write .
```

## CI
- GitHub Actions (`.github/workflows/ci.yml`)
- Runs `npm test` in both `forge/` and root on push/PR

## Forge Manifest Modules
- `llm` — Claude model registration
- `jira:issuePanel` — the Copilot panel (UI Kit, `render: native`)
- `rovo:agent` — SupportPilot Agent for Rovo chat
- `rovo:mcp` — SupportPilot MCP tools (`analyse-issue`, `request-reply-approval`, `publish-approved-reply`)
- `action` — `analyse-issue` (GET), `post-approved-reply` (CREATE), `request-reply-approval` (CREATE), `publish-approved-reply` (CREATE)
- `function` — `resolver`, `analyse-action`, `post-action`, `approval-action`, `publish-mcp-action`

## Permissions / Scopes
Granular Jira scopes (no `write:jira-work`):
`read:jira-work`, `write:servicedesk-request`, `write:issue:jira`,
`read:comment:jira`, `read:comment.property:jira`, `read:group:jira`, `read:project:jira`,
`read:project-role:jira`, `read:user:jira`, `read:avatar:jira`,
`read:servicedesk-request`, `read:knowledgebase:jira-service-management`, `storage:app`
