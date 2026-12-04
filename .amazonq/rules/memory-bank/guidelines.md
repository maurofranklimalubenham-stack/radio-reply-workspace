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

## Git & Pull Request Workflow

### Credentials
- Windows Credential Manager stores `maurolima-sys` (wrong). Always bypass it with the token from `.env` (`GITHUB_TOKEN`).
- Push and API calls use the token inline in the URL — never store or log it:
  ```
  git -c credential.helper= push "https://maurofranklimalubenham-stack:<TOKEN>@github.com/maurofranklimalubenham-stack/radio-reply-workspace.git" <branch>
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
