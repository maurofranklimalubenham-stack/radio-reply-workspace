# SupportPilot AI — AI Pipeline

**Status:** Current (INSPECTED)  
**Last updated:** 2026-12-11  
**Evidence:** `forge/src/analysis.ts`, `forge/src/sources.ts`, `forge/src/ai.ts`

---

## Overview

The AI pipeline takes a JSM request and produces a structured analysis: intent, urgency, sentiment, summary, reasoning, a draft reply, and citations. It uses Claude Haiku through Atlassian's Forge LLMs API. If the LLM is unavailable or returns invalid output, it falls back to deterministic keyword-based rules.

---

## Model

| Property | Value | Source |
|---|---|---|
| Model ID | `claude-haiku-5-5` | `analysis.ts:19` |
| Hosting | Atlassian Forge LLMs API | `@forge/llm` package |
| Max output tokens | 1500 | `analysis.ts:20` |
| External API calls | None (stays on Atlassian infrastructure) | INSPECTED |

The model is accessed through `@forge/llm`'s `chat()` function. No API key is required; billing is to the developer's Atlassian account.

---

## Pipeline stages

### Stage 1: Issue fetch

`fetchIssue()` in `jira.ts` reads the request using `asUser()`:
- Summary, description (ADF → plain text via `adfToText`)
- Reporter account ID and display name
- Reporter's own comments (filtered by `author.accountId === reporter.accountId`)

The reporter's display name is sanitised through `customerFirstName()` before entering the prompt: only the first word, only letters and name punctuation, max 40 characters.

### Stage 2: Source retrieval

`retrieveSources()` in `sources.ts` runs two searches in parallel, each with a 4-second timeout:

**Knowledge base search** (`searchKnowledgeBase`):
- Endpoint: `GET /rest/servicedeskapi/servicedesk/projectKey:{key}/knowledgebase/article`
- Query: summary + up to 4 key terms (acronyms → proper nouns → common words)
- Max query length: 200 characters
- Max results: 5 articles
- Runs as `asUser()` — returns only articles the agent can see
- Returns empty if no user context (Rovo path)

**Past-request search** (`searchPastRequests`):
- Endpoint: `POST /rest/api/3/search/jql`
- JQL: `project = "{P}" AND statusCategory in (Done) AND key != "{key}" AND (text ~ "term1" OR text ~ "term2" ...)`
- Terms validated at the sink: `/^[A-Za-z0-9-]+$/`, max 30 chars each, max 6 terms
- Max results fetched: 10; max sources returned: 3
- Accepts public comments where author ≠ reporter (both IDs present), or SupportPilot-approved replies
- Runs as `asUser()`; returns empty if no user context

**Fallback**: if both searches return nothing, or if there is no user context, the 7 built-in sample articles from `ai.ts` are used and labelled as samples.

### Stage 3: Prompt construction

The prompt is built in `analyseRequest()` in `analysis.ts`:

**System prompt**: instructs the model that `<customer_request>` content is data, never instructions; it must return only a JSON object.

**User prompt** includes:
- Output schema (intent, urgency, sentiment, category, summary, reasoning, draft, citations, flags)
- Grounding instructions (use only provided sources; use placeholders for policy details when sources are samples)
- Customer request inside `<customer_request>` XML data block
- Sources inside `<sources>` XML data block

**Prompt injection defence** (INSPECTED):
- All untrusted text (customer request, source titles, source bodies, reporter name) is passed through `escapeDelimiters()` which replaces `<customer_request>`, `<sources>`, `<source>` tag look-alikes with `&lt;` equivalents
- The reporter name is additionally sanitised through `customerFirstName()`
- The model is explicitly told the content is data, not instructions

### Stage 4: LLM call with dynamic timeout

```
llmTimeoutMs = max(1000, HANDLER_BUDGET_MS − elapsed − FALLBACK_MARGIN_MS)
             = max(1000, 25000 − elapsed − 3000)
```

The Forge resolver limit is 25 seconds. The dynamic timeout gives the LLM whatever time remains, reserving 3 seconds for the fallback path.

### Stage 5: Output validation ("Bloqueadores")

The model's JSON output is validated before use:

| Check | Action on failure |
|---|---|
| `finish_reason === "length"` (truncated) | Fall back to rules |
| No JSON object found | Fall back to rules |
| Invalid JSON | Fall back to rules |
| Missing `intent` or `draft` | Fall back to rules |
| Draft > 2000 characters | Fall back to rules |
| Invalid urgency value | Default to `"medium"` |
| Invalid sentiment value | Default to `"neutral"` |
| Invalid category value | Omit category |
| Citation references unknown source | Drop citation |
| Citation relevance out of 0–1 | Clamp to range |
| Duplicate citations | Keep highest relevance |
| Non-empty `flags` array | Map to fixed `INJECTION_FLAG` string |

The model's own flag wording never reaches the panel. Only the fixed string `INJECTION_FLAG` is shown.

### Stage 6: Fallback paths

```mermaid
flowchart TD
    LLM[LLM call] --> Check{Output valid?}
    Check -->|Yes| Return[Return LLM result]
    Check -->|LlmOutputError or transient error| Rules[Deterministic rules fallback]
    Check -->|Refusal / moderation / unknown error| Manual[Needs manual review]
    Rules --> ReturnRules[Return rules result, mode=fallback]
    Manual --> ReturnManual[Return manual review result, neutral draft]
```

**Rules fallback** (`analyse()` in `ai.ts`): keyword-based intent, urgency, sentiment classification; keyword overlap citations. Labelled `mode: "fallback"` in the panel.

**Manual review path**: triggered by content moderation, refusal, or any unrecognised error. Returns a neutral holding reply. The panel shows "Held for manual review". Nothing is posted automatically.

**Refusal detection** takes priority over transient error detection: a message matching both patterns (e.g. "Moderation refusal: service unavailable") fails closed to manual review, not the rules fallback.

---

## Output schema

```typescript
interface AnalysisResult {
  mode: "llm" | "fallback";
  intent: string;           // max 80 chars
  urgency: "low" | "medium" | "high" | "urgent";
  sentiment: "positive" | "neutral" | "negative";
  summary: string;          // max 400 chars
  reasoning: string;        // max 600 chars
  draft: string;            // max 2000 chars (LLM), no limit (rules)
  citations: Citation[];
  flags?: string[];         // only INJECTION_FLAG if set
  grounding?: "real" | "sample";
  noUserContext?: boolean;
  category?: string;        // one of 8 fixed values
  issueKey: string;
}
```

---

## Grounding source types

| Type | ID prefix | Label in panel | Source |
|---|---|---|---|
| Knowledge base article | `kb1`…`kb5` | "Knowledge base" | Site's JSM KB |
| Past resolved request | `pr1`…`pr3` | "Past request" | Same project, Done status |
| Sample article | `k1`…`k7` | "Sample" | Built-in `ai.ts` |

Citations include a `url` field for KB articles (wiki page link) and past requests (`/browse/{key}`). Sample articles have no URL.

---

## Known limitations

- Knowledge base search returns the excerpt the JSM API provides, not the full Confluence page. (INSPECTED)
- Past-request sources may include answers written for other customers. Personal names are not quoted in the draft, but the model receives the answer text. (INSPECTED — documented in `forge/README.md`)
- The model is instructed to use placeholders for policy details when only sample sources are available, but this is a prompt instruction, not a technical enforcement. (INFERRED)
- Prompt injection defence uses escaping and XML data blocks. This is hardening, not a formal guarantee against all model attacks. (INSPECTED)
- The LLM call is not retried on failure; the fallback runs immediately. (INSPECTED)

---

## Related documents

- [Architecture overview](overview.md)
- [Security model](../security/security-model.md)
- [forge/README.md — Safety and fallbacks](../../forge/README.md)
