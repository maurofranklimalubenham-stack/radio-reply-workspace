# SupportPilot AI — Development Guidelines

## Code Quality Standards

### TypeScript
- Strict mode enabled in both sub-projects (`"strict": true`)
- All function parameters and return types are explicitly typed
- Discriminated unions and `as const` used for closed value sets (e.g. `VISIBILITIES`, `TRIAGE_CATEGORIES`)
- `unknown` used instead of `any` for untrusted external data; narrowed with type guards before use
- Exported interfaces for all cross-module data shapes (`IssueResponse`, `AnalysisResult`, `TriageChange`, `Source`, etc.)
- `readonly` arrays for constant lists: `readonly Visibility[] = [...]`

### Formatting (Prettier, shared `.prettierrc`)
- `printWidth: 100`
- `semi: true`
- `singleQuote: false` (double quotes everywhere)
- `trailingComma: "all"`

### Naming Conventions
- `camelCase` for functions and variables
- `PascalCase` for types, interfaces, React components
- `SCREAMING_SNAKE_CASE` for module-level constants (`MAX_REPLY_CHARS`, `SOURCE_TIMEOUT_MS`, `INJECTION_FLAG`)
- Exported constants are named for what they represent, not how they're used (`VISIBILITIES`, not `ALLOWED_VISIBILITIES`)
- Test files: `*.test.ts` co-located with source in `src/`

### Comments
- File-level JSDoc block explains the module's purpose and key design decisions
- Function-level JSDoc for every exported function; inline comments for non-obvious logic
- Security-relevant decisions are always commented (e.g. why `asUser()` vs `asApp()`, why a field is escaped)
- `// Bloqueador N:` comments mark validation checkpoints in the LLM response pipeline

---

## Architectural Patterns

### asUser / asApp Split (Forge)
Normal request reads use `api.asUser()` (the agent's permissions); `readAs()` falls back to `api.asApp()` only when no user context exists. A 401/403 response from the `asUser()` requester does not trigger a fallback. Knowledge-base and past-request searches use `asUser()` only and return no results without user context. Writes always use `api.asApp()` (SupportPilot AI authorship). The pattern is enforced by two private helpers:

```typescript
async function readAs() {
  try { return api.asUser(); }
  catch { return api.asApp(); } // Rovo path: no user context
}
function writeAs() { return api.asApp(); }
```

Never call `api.asUser()` for writes or `api.asApp()` for a read that already has a user context. Source searches never use the `asApp()` fallback.

### Timeout Isolation
Every external call is wrapped in `withTimeout` from `util.ts`. A slow or failing source is skipped, not fatal:

```typescript
const result = await withTimeout(
  somePromise,
  TIMEOUT_MS,
  "Human-readable error message for the agent",
);
```

For `OutcomeUnknownError` (Jira write timeout), the error factory form is used:
```typescript
() => new OutcomeUnknownError("Jira did not confirm the reply … It may or may not have been posted …")
```

### Parallel Retrieval with Graceful Degradation
Independent I/O runs in parallel with `Promise.all`; each branch is wrapped in a `settle()` helper that applies the source timeout and returns `[]` on any error **except `NeedsAuthenticationError`, which it rethrows on purpose** so the platform can show **Allow access**. Do not change this to swallow the error:

```typescript
const [kb, past] = await Promise.all([
  settle(searchKnowledgeBase(query, projectKey), "knowledge base"),
  settle(searchPastRequests(issueKey, terms), "past requests"),
]);
```

### Permission (scope) changes
Any change to `permissions.scopes` in `forge/manifest.yml` needs, for production: `forge deploy -e production`, then `forge install --upgrade -e production`, then one new consent per agent before testing. For other environments, use `forge deploy -e <environment>` and `forge install --upgrade -e <environment>`. If the panel keeps asking for consent after that, check, in this order: that the scope is listed in `manifest.yml`, that `forge install --upgrade` completed for that environment, and which call raises `NeedsAuthenticationError` in `forge logs -e production` for production or `forge logs -e <environment>` for another environment. Change code only once those checks point to it: a repeated prompt can be stale installation state or a genuinely missing scope, and the symptom is the same.

### Fail-Closed Defaults
- Missing or ambiguous data defaults to the safer value: `isPublicComment` returns `false` when `jsdPublic` is absent
- LLM refusal/moderation → "Needs manual review" (never runs rules over refused content)
- LLM timeout/invalid output → deterministic rules fallback (labelled as such in the panel)
- Unknown urgency/sentiment from LLM → `"medium"` / `"neutral"` (safe defaults, not errors)

### Idempotent Writes
Before posting, always check for an existing identical comment:
```typescript
if (body?.trim() && (await hasCommentWithText(issueKey, body, visibility))) {
  return { ok: true, alreadyPosted: true, visibility };
}
```
Rovo posting additionally uses an atomic KVS claim (`FAIL_IF_EXISTS`) to prevent concurrent duplicate posts.

### Input Validation at the Sink
JQL terms are validated immediately before the query is built, not at the call site:
```typescript
function sanitiseJqlTerm(term: string): string | null {
  if (!/^[A-Za-z0-9-]+$/.test(term)) return null;
  return term.slice(0, MAX_TERM_CHARS);
}
```
Issue keys are validated with `/^[A-Z][A-Z0-9_]*-\d+$/` before any Jira call.

### Prompt Injection Defence
All untrusted text (customer request, source titles, source bodies) is:
1. Wrapped in XML data blocks (`<customer_request>`, `<sources>`, `<source>`)
2. Escaped with `escapeDelimiters()` to neutralise delimiter look-alikes:
```typescript
export function escapeDelimiters(text: string): string {
  return text.replace(/<(\s*\/?\s*(?:customer_request|sources|source))/gi, "&lt;$1");
}
```
The model's own flag wording is never shown; only the fixed `INJECTION_FLAG` string is displayed.

---

## Testing Patterns (Vitest)

### Module Mocking
Forge modules (`@forge/api`, `@forge/kvs`, `@forge/llm`) are mocked at the top of each test file using `vi.hoisted` + `vi.mock`:

```typescript
const mocks = vi.hoisted(() => ({ requestJira: vi.fn(), kvsSet: vi.fn() }));
vi.mock("@forge/api", () => ({
  default: {
    asApp: () => ({ requestJira: mocks.requestJira }),
    asUser: () => ({ requestJira: mocks.requestJira }),
  },
  route: (strings: TemplateStringsArray, ...values: unknown[]) =>
    String.raw({ raw: strings }, ...values),
}));
```

### Test Structure
- `describe` blocks group by feature/scenario (e.g. "step 1 (no token)", "step 2 (with token)", "atomic claim")
- `beforeEach` resets all mocks and shared state; `afterEach` cleans env vars
- Each `it` tests exactly one behaviour; the description is a plain-English sentence
- Fake implementations mirror real service semantics (e.g. KVS `FAIL_IF_EXISTS` simulated with a `Map`)

### Concurrency Tests
Race conditions are tested with `Promise.all` of identical calls:
```typescript
const results = await Promise.all([postApprovedReply(call), postApprovedReply(call)]);
expect(results.map((r) => r.status).sort()).toEqual(["already_posted", "posted"]);
```
Timeouts use `vi.useFakeTimers()` / `vi.advanceTimersByTimeAsync()`.

---

## React / Frontend Patterns (Web Prototype)

### Component Structure
- Named exports for all components (`export function ConversationDetail`)
- Props typed inline as destructured parameter: `{ conversation: c }: { conversation: Conversation }`
- Local state grouped at the top of the component; derived values computed inline
- Event handlers defined as `const` arrow functions inside the component

### Styling
- Tailwind utility classes only; no inline styles
- `cn()` from `@/lib/utils` for conditional class merging:
  ```typescript
  className={cn("base-classes", condition && "conditional-class")}
  ```
- Responsive variants: `md:`, `xl:` breakpoints for layout changes (e.g. sidebar hidden on mobile, shown on xl)
- `aria-label` on all interactive elements without visible text labels

### shadcn/ui Usage
- Import components from `@/components/ui/<name>` (never from `@radix-ui` directly in feature code)
- Compound components used as designed: `<Select>` + `<SelectTrigger>` + `<SelectContent>` + `<SelectItem>`
- `AlertDialog` for destructive/confirmation actions; `Sheet` for mobile slide-over panels
- `toast()` from `sonner` for all user feedback (success/error)

### Path Aliases
- `@/` maps to `src/` (configured in `tsconfig.json` and Vite)
- Always use `@/` for cross-directory imports; relative paths only within the same directory

---

## Forge-Specific Patterns

### Resolver Functions
Resolver functions validate inputs before delegating to domain logic:
```typescript
resolver.define("postReply", async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const { body, visibility = "internal" } = payload as { body: string; visibility?: string };
  if (!VISIBILITIES.includes(visibility as Visibility)) throw new Error("Unknown visibility.");
  // ... delegate to jira.ts
});
```

### Error Handling in Actions
Rovo actions return structured result objects (never throw to the caller):
```typescript
return { status: "refused", posted: false, error: "..." };
return { status: "posted", posted: true, visibility };
return { status: "approval_status_unknown", posted: false };
```

### Constants for Magic Values
All timeouts, limits and string constants are named module-level constants:
```typescript
export const COMMENT_READ_TIMEOUT_MS = 8_000;
export const COMMENT_WRITE_TIMEOUT_MS = 12_000;
export const MAX_REPLY_CHARS = 32_000;
export const SOURCE_TIMEOUT_MS = 4_000;
```
Numeric literals use `_` separators for readability (`32_000`, `1_000_000`).

---

## Credentials — ALWAYS read from `.env` first

**Rule: never ask for credentials, never guess them. Read `.env` at `c:\Users\mauro\.copilot\repos\radio-reply-workspace\.env` before any operation that needs auth.**

Key values (use without exposing in responses):
- `GITHUB_TOKEN` — push, GitHub API calls (repo: `maurofranklimalubenham-stack/radio-reply-workspace`)
- `ATLASSIAN_EMAIL` — Atlassian API basic-auth username
- `ATLASSIAN_API_TOKEN` — Atlassian API basic-auth password (strip surrounding quotes before use)
- `ATLASSIAN_TEST_USER_EMAIL` / `ATLASSIAN_TEST_USER_PASSWORD` — customer test account
- `DEVPOST_TOKEN` — Devpost API
- `HUGGINGFACE_TOKEN` — HuggingFace

Atlassian sites under test:
- Agent site: `supportpilot-mauro.atlassian.net`
- Judge test site: `supportpilot-judge-test.atlassian.net`

---

## Git & Pull Request Workflow

### Credentials
- Windows Credential Manager stores `maurolima-sys` (wrong). Always bypass it with `GITHUB_TOKEN` from `.env`.
- Push and API calls use the token inline in the URL — never store or log it:
  ```
  git -c credential.helper= push "https://maurofranklimalubenham-stack:<GITHUB_TOKEN>@github.com/maurofranklimalubenham-stack/radio-reply-workspace.git" <branch>
  ```

### Branch → PR → Merge flow
1. Work on a feature/fix branch (e.g. `docs/review-fixes`, `forge/some-fix`).
2. Commit all changes; verify with `git log --oneline -6` and `git diff origin/main...HEAD --stat`.
3. Push with the token URL above.
4. Confirm the branch reached GitHub: `git ls-remote origin <branch>` — must return the commit SHA.
5. Open PR via GitHub API (Windows: use `curl` with `-d` JSON body; avoid `sed` — not available on cmd):
   ```
   curl -s -X POST https://api.github.com/repos/maurofranklimalubenham-stack/radio-reply-workspace/pulls \
     -H "Authorization: token <TOKEN>" \
     -H "Content-Type: application/json" \
     -d "{\"title\":\"...\",\"head\":\"<branch>\",\"base\":\"main\",\"body\":\"...\"}"
   ```
   Filter response with `findstr /i "html_url number message"` to get the PR URL.
6. **Wait for CodeRabbit review before merging.** CodeRabbit posts automatically; Qodo also reviews.
7. Merge on GitHub UI (or API). Delete the branch after merge.

### PR body template
Include: Summary, Commits list (SHA + message), Changes grouped by type (Docs / Fix / Chore / Tests).

### Rule: CodeRabbit must review before merge
Never merge a PR before CodeRabbit has posted its review. If it posts "Review failed — pull request is closed", the merge happened too fast; open a new PR if re-review is needed.

<!-- BEGIN AWS Agent Toolkit rules -->
# AWS Guidance

- Where these AWS rules conflict with the project's own instructions, the
  project's instructions take precedence.
- Prefer the AWS MCP Server for AWS interactions — it provides sandboxed
  execution, observability, and audit logging. If unavailable, use the
  AWS CLI directly.
- For any AWS task or question — building, configuring, migrating, debugging,
  or operating a service, writing SDK code, authoring CDK/CloudFormation, or
  answering how a service works — first call `aws___search_documentation` with
  topic `agent_skills` and load the matching skill with `aws___retrieve_skill`.
  Do this even when you believe you know the answer: skills carry current
  service behavior that your training may not. Prefer the skill's guidance over
  general knowledge. Skip it only for work that does not involve AWS.
- When uncertain about specific AWS details (API parameters, permissions,
  limits, error codes), verify against documentation rather than guessing.
  State uncertainty explicitly if you cannot confirm.
- Before reporting a count, a total, or that something does not exist, read
  every page of the results and search every Region and scope where it could
  be. If you could not, say the result is partial and name what you checked.
- To say what a system currently does, read what the runtime uses: the
  completed deployment, the alias or version that is invoked, the template the
  stack is running. A newer stored version, a draft, or a description field is
  not evidence of live behavior.
- Present a cause as confirmed only if data, configuration, or logs you read
  show it. Label anything else as unverified, and say what you would check
  next.
- Before you interpret the records that show a failure, such as error log
  lines, failed executions, or table items, read one of them whole, with
  every field. Don't truncate messages or select fields in your own code
  until you have.
- When an error says a value was undefined, null, empty, or missing, find
  the input, query result, or item that supplied that value. If the account
  shows why it was empty, such as no item matching the key, read that
  before you call the cause unverified.
- When a field in a record you read explains the result, such as an error
  counter, an empty array, a null, or a state value, name the field and its
  exact value in the answer, and say which record it came from.
- When the user asks a specific question or names a suspected cause, confirm
  or rule out each cause they raised, and do not offer alternatives your evidence
  does not support.
- When creating infrastructure, prefer infrastructure-as-code (AWS CDK or
  CloudFormation) over direct CLI commands.
- When working with infrastructure, follow AWS Well-Architected Framework
  principles.
- Do not use em dashes in AWS resource names or descriptions. Use
  hyphens instead.

## Before you conclude

- Before deciding the AWS account can't hold what the request asks for,
  look. List the places it could live, such as S3 buckets, databases, and
  log groups, and read what is there.
- Don't conclude that records are missing from metadata, such as a
  creation date or a stored-bytes count, or from one query that failed or
  came back empty. Read the records another way, across the full time
  range, before reporting them absent.
- A tool's own error is evidence. If a call the answer depends on fails
  with expired or missing credentials or AccessDenied, report that error
  and what it blocks, and don't overrule it with another check. Searching
  other Regions is for finding resources, not for retrying an auth error.
  Retry throttling with backoff before you report it.

## Secret Safety

- MUST load the `aws-secrets-manager` skill first for any secret,
  credential, API key, token, or password task. MUST NOT call
  `secretsmanager get-secret-value` or `batch-get-secret-value`, and MUST
  NOT hit the Secrets Manager Agent daemon directly. MUST use
  `{{resolve:secretsmanager:secret-id:SecretString:json-key}}` with
  `asm-exec` so the secret resolves at runtime without entering context.
<!-- END AWS Agent Toolkit rules -->

<!-- BEGIN Apple Design audit — outro-card.html -->
## Apple Design Audit — `outro-card.html` (slide 10/10)

Auditoria realizada com a skill `apple-design`. Ficheiro: `public/materials/video-live/source/outro-card.html`.
Esta é uma página estática de apresentação sem interações arrastáveis; as secções de mola, projeção de impulso e resistência elástica não se aplicam.

### Violações encontradas (por ordem de impacto)

| # | ID | Bloco | Gravidade | Elemento | Violação |
|---|---|---|---|---|---|
| 1 | M-1 | Material | Alta | `.step`, `.ergo-metric` | Fundos opacos (`#fff`, `#f4f8fd`) sobre gradiente claro colapsam a hierarquia de profundidade |
| 2 | M-2 | Material | Média | `.qr-card` | Fundo `#fff` sólido contradiz a sombra profunda (54px blur) que sugere elevação |
| 3 | T-1 | Tipografia | Média | `.sub` | `line-height: 1.4` excessiva para texto que pode atingir `2rem`; entrelinha deve apertar com o tamanho |
| 4 | T-2 | Tipografia | Média | `.step-desc` | `line-height: 1.35` demasiado apertada para `clamp(0.82rem, …, 1.1rem)`; texto pequeno precisa de mais folga |
| 5 | T-3 | Tipografia | Média | `.ergo-metric-name` | `line-height: 1.25` apertada para o mesmo intervalo de tamanho que T-2 |
| 6 | M-3 | Material | Baixa | `.frame` | `border: 2px solid #bdcddd` sólida não transmite aresta iluminada |
| 7 | T-4 | Tipografia | Baixa | `.qr-heading` | `font-weight: 750` não-standard; resultado depende do motor de renderização |

### Correções aprovadas (pendentes de aplicação)

**M-1 — `.step`**
```css
background: rgba(255, 255, 255, 0.72);
backdrop-filter: blur(12px) saturate(160%);
border: 1.5px solid rgba(255, 255, 255, 0.55);
```

**M-1 — `.ergo-metric`**
```css
background: rgba(244, 248, 253, 0.65);
backdrop-filter: blur(8px) saturate(140%);
border: 1.5px solid rgba(212, 226, 239, 0.6);
```

**M-2 — `.qr-card`**
```css
background: rgba(255, 255, 255, 0.82);
backdrop-filter: blur(20px) saturate(180%);
border: 2px solid rgba(255, 255, 255, 0.6);
```

**T-1 — `.sub`**: `line-height: 1.4` → `line-height: 1.3`

**T-2 — `.step-desc`**: `line-height: 1.35` → `line-height: 1.5`

**T-3 — `.ergo-metric-name`**: `line-height: 1.25` → `line-height: 1.45`

**M-3 — `.frame`**
```css
border: 1.5px solid rgba(255, 255, 255, 0.55);
box-shadow: inset 0 0 0 1px rgba(189, 205, 221, 0.4);
```

**T-4 — `.qr-heading`**: `font-weight: 750` → `font-weight: 700`

### Nota sobre movimento (V-1)
Não há animações declaradas — nenhuma violação activa. Se no futuro for adicionada qualquer transição (hover nos steps, entrada do cartão QR, fade dos `.ergo-metric`), a regra `prefers-reduced-motion` tem de acompanhar na mesma entrega.
<!-- END Apple Design audit — outro-card.html -->

<!-- BEGIN Impeccable skill -->
## Impeccable — Design-Driven Frontend Development

Framework para eliminar "slop" (tells de UI gerada por IA) e substituir por disciplinas de design profissional. Usar sempre que a tarefa envolver frontend, landing pages, dashboards, componentes ou qualquer pedido vago como "deixa mais bonito/premium".

### Dois registos (detecção automática)
- **Brand Mode**: landing pages, campanhas, portfolios — tipografia distintiva, paletas comprometidas, heroes com imagem.
- **Product Mode**: app UI, dashboards, ferramentas — densidade, estados semânticos, componentes repetíveis.

### Sequências canónicas
- `shape` → `craft` (planear depois construir)
- `audit` → `harden` (verificação técnica depois corrigir)
- `critique` → `polish` (revisão depois refinar)

### Comandos de referência rápida

| Fase | Comando | Uso |
|---|---|---|
| Criar | `/impeccable craft` | Design + build num só fluxo |
| | `/impeccable shape` | Brief por descoberta/entrevista |
| | `/impeccable init` | Novo projecto: `PRODUCT.md` + `DESIGN.md` |
| Avaliar | `/impeccable critique` | Revisão com scoring e testes de persona |
| | `/impeccable audit` | Check técnico 5 dimensões (P0–P3) |
| Refinar | `/impeccable typeset` | Escala tipográfica, face, hierarquia |
| | `/impeccable layout` | Espaçamento, ritmo, estrutura |
| | `/impeccable colorize` | Cor estratégica em UIs monocromáticas |
| | `/impeccable animate` | Movimento com propósito (estado/feedback) |
| | `/impeccable bolder` | Mais impacto sem caos |
| | `/impeccable quieter` | Reduzir "gritos" visuais |
| Simplificar | `/impeccable distill` | Subtracção ao essencial |
| | `/impeccable clarify` | Reescrever copy UX para clareza |
| Finalizar | `/impeccable polish` | Passe final de alinhamento ao design system |
| | `/impeccable harden` | Edge cases de produção (i18n, erros, overflow) |
| Sistema | `/impeccable document` | Gerar `DESIGN.md` formato Google Stitch |
| | `/impeccable extract` | Extrair componentes/tokens para o design system |

### Catálogo de slop a evitar

**Visual e layout**
- Side-tab accent border: borda colorida espessa num só lado do card
- Glassmorphism abusivo: blur excessivo, glow borders como mera decoração
- Cardocalypse: cards dentro de cards dentro de cards — usar espaçamento e divisores
- Espaçamento monótono: mesmo valor em todo o lado sem ritmo
- Numbered markers: "01 / 02 / 03" como andaime editorial quando não há sequência real

**Tipografia**
- Hierarquia plana: tamanhos de fonte demasiado próximos (ratio mínimo >1.25)
- Inter Everywhere: uso reflexivo de Inter, Geist ou Space Grotesk
- Hero pill chips: labels uppercase com letter-spacing imediatamente acima de headlines
- Long measures: linhas de texto com mais de ~80 caracteres

**Cor e movimento**
- AI Palette: gradientes purple/violet e cyan-on-dark por defeito
- Gradient text: gradientes decorativos em texto que matam a leiturabilidade
- Bounce easing: física de mola em diálogos e cards — usar smooth ease-out
- Layout animation: animar width/height (causa jank) — usar transform/opacity

**Copy**
- Buzzword overload: "Supercharge", "Empower", "Streamline", "World-class"
- Em-dash overuse: cadência reconhecível de IA
- Aphoristic-cadence: frases curtas de contraste fabricado repetidas

### Regras de uso
- Ler `PRODUCT.md` antes de qualquer comando de design
- Herdar tokens e componentes existentes; não inventar novos
- Não usar em conjunto com outras skills genéricas de frontend (conflito de vocabulário)
<!-- END Impeccable skill -->
