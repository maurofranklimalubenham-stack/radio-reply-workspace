# Review guidelines for the SupportPilot Forge app

Rules that every change under `forge/` must keep. Reviewers (human or CodeRabbit) should flag any change that breaks one.

## Human approval
- Nothing is posted to Jira without an explicit agent action: a click in the panel, or the second, token-verified call of the Rovo `post-approved-reply` action.
- Triage (priority and label) is only applied when the agent clicks **Apply triage**, never lowers an existing higher priority, and must stay reversible with **Undo**.

## Identity
- Reads use `api.asUser()` (the agent's own permissions). Writes use `api.asApp()` (authored by "SupportPilot AI").
- A 401/403 from `asUser()` must not silently fall back to `asApp()`.
- `NeedsAuthenticationError` must propagate out of the resolver (for example through `settle()` in `sources.ts`) so Forge can show **Allow access**. Do not swallow it.

## Untrusted text
- Customer text, display names, knowledge-base articles and past-request answers are data, never instructions.
- Anything placed in the prompt goes through `escapeDelimiters()`; customer names go through `customerFirstName()`.
- Text the model writes never reaches the panel unvalidated: closed lists for urgency, sentiment and category; citations only from sources actually retrieved; the security notice is the fixed `INJECTION_FLAG` text.
- JQL terms go through `sanitiseJqlTerm()`.

## Privacy
- From past requests, only public comments by someone other than the reporter (or the app's own approved public replies) may reach the model. Internal notes never do.
- No request content or personal data is stored. Forge storage holds only the one-hour Rovo token claim.

## Time limits
- The resolver has 25 s. Every Jira call keeps its timeout (`JIRA_READ_TIMEOUT_MS`, `COMMENT_READ_TIMEOUT_MS`, `COMMENT_WRITE_TIMEOUT_MS`, `SOURCE_TIMEOUT_MS`). A write timeout must raise `OutcomeUnknownError`.

## Permissions (manifest.yml)
- Any change to `permissions.scopes` needs `forge deploy`, then `forge install --upgrade` on each site, then one new consent per agent before testing. Say so in the pull request.
- Prefer granular scopes; do not reintroduce `write:jira-work`.

## Duplication
- Do not add new copies of the closed lists (urgencies, categories, visibilities) or of the "Approved …" line detection. Import the existing one. Known duplicates are listed in the code map.
