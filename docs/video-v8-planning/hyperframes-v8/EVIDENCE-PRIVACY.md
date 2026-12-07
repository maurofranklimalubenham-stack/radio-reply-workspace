# Evidence and privacy review

## What the preview shows

- Redacted derivatives of genuine Jira Service Management test-site captures: request, SupportPilot analysis, triage, audience controls, public-reply result, portal, and security notice.
- Two close-up cards cropped from the already-redacted `analysis-redacted.png` working derivative: `request-detail-closeup.png` and `analysis-panel-closeup.png`. They are enlarged crops, not new screenshots.
- `portal-submit-safe.mp4` is genuine sample-portal footage with request details redacted. It shows the form being filled, not a submitted request or a Jira automation event.
- Explanatory install, portal handoff, routing, source, triage, MCP, architecture, and privacy cards are editorial graphics, not screenshots of live execution. Their labels identify them as explanations or illustrations.
- Rovo screenshots are genuine redacted test-site captures of a separate Rovo Agent flow. They are not MCP evidence.
- The QR code opens the SupportPilot AI Devpost project page. It does not open a customer support portal.

## MCP evidence inventory

No genuine visual capture of these steps is present in the available production materials:

1. External MCP client connected through Atlassian OAuth 2.1.
2. Read-only MCP issue analysis.
3. Proposed reply and intended internal visibility.
4. Jira human review and approval.
5. The `MCP reply published` result.
6. Read-only Jira API response confirming `public: false` for comment 10023.

The external MCP workflow is consequently represented only by cards labelled **“Illustrative workflow — no run captured.”** No login, execution, approval, publication result, or API output is reconstructed. Rovo evidence and an existing Jira comment are not substituted for MCP footage.

## Redaction and data handling

- The composition uses redacted derivatives; reporter/account names, identifiers, email addresses, source details, and approval tokens are hidden or removed.
- Request text appears only where needed to explain the fictional support issue and is covered by a redacted-capture label.
- The close-ups inherit the redactions from their working source. Do not replace them with raw browser screenshots.
- No OAuth token, credential, or real account metadata appears in the review frames inspected.
- The selected QR destination is the project page, and the card says so directly.

## Privacy wording boundary

The narration distinguishes in-Jira processing through Atlassian Forge from an external MCP client, which receives request-derived content and may process it under its own provider's terms. It also describes temporary storage for the exact MCP reply and approval metadata. This is more limited than a blanket claim that all request data always remains within Atlassian Cloud.

The existing public Devpost text contains the broader claim “request data never leaves Atlassian Cloud.” This video-preparation task did not change Devpost. Review and correct that public copy before using it alongside an external-MCP demonstration.

## Before public release

- Review the complete video at normal playback size, including browser/site identifiers and every screenshot crop.
- Scan the QR on a separate device and verify it opens the SupportPilot project page.
- Reconfirm MCP labels if genuine evidence is captured in a separately authorized session.
- Do not present the current MCP cards as proof of an OAuth or publication run.
