# v8 proposed narration — MCP and privacy scenes

The following is the proposed English voice-over for the new MCP and corrected privacy scenes. It does not claim that the OAuth sign-in was recorded. The MCP scene must be paired with genuine captured evidence before export.

## External MCP and Rovo — approved voice text, current v8 block 05

> External MCP is separate from the Jira panel and from Rovo. In the intended workflow, a connected client can request read-only analysis and receive a reply proposal. A Jira agent reviews the exact text and audience before approving publication. The cards here are illustrative; no MCP call, approval, publication, or API check is shown.
>
> Rovo is a separate integration. The redacted test-site captures illustrate its two-step flow: first, review the exact reply and audience; then, make a second call using the same request, text, and audience, together with the approval token.

**Evidence note:** the MCP cards are explicitly illustrative and do not show a live client call, approval, publication, or API check. The separate Rovo material consists of redacted captures from a Rovo-enabled test site; it is not evidence for the MCP flow. The narration must stay paired with those labels.

**Performance note:** keep a calm conversational read. Use natural pauses; do not accelerate the voice to fill the 52-second allocation.

**Required on-screen labels:**

- `EXTERNAL MCP CLIENT`
- `ALREADY CONNECTED · SIGN-IN NOT RECORDED`
- `READ-ONLY ANALYSIS`
- `PROPOSED REPLY · INTERNAL`
- `JIRA AGENT REVIEW`
- In a separate scene only: `ROVO AGENT · SEPARATE FROM MCP`

Only add `MCP CLIENT RESULT` or `JIRA API · READ-ONLY VISIBILITY CHECK` if genuine visual evidence of that exact step is captured and reviewed. The December 5 IT-18 take does not contain either result.

## Architecture and privacy — target 03:09–03:39

Use the user's wording unchanged:

> Inside Jira, analysis uses Claude Haiku through Atlassian Forge. With an external MCP client, request-derived analysis and proposed replies return to that client and may be processed by its AI provider under its own terms. Forge temporarily stores the exact MCP reply and approval metadata for 15 minutes; expired records may remain for up to 48 hours before deletion.

**Read duration:** 59 words; approximately 30 seconds at 118 words per minute. Keep the music below the voice and leave the final “before deletion” fully audible.

## Documentation check

The wording is supported by the current `README.md` and `forge/README.md`:

- `forge/README.md:25` says the in-app Forge LLM call is hosted by Atlassian and separately explains that request-derived MCP results may be processed by the connected client's AI provider.
- `forge/README.md:49` describes the external connection as Atlassian OAuth 2.1.
- `forge/README.md:45` says the exact proposal and audience are stored in Forge KVS for 15 minutes.
- `forge/README.md:71` expands the stored metadata to the proposed reply, request key, visibility, requester/approver account IDs, and decision/publication status; expired records may remain for up to 48 hours before deletion.
- `README.md:31–33, 92` makes the same external-client boundary and retention qualification.

**Discrepancy:** none found. “Approval metadata” is accurate shorthand; the README lists its fields in detail. Do not replace the line with a broad “no data leaves Atlassian” claim. That would omit the external MCP client data path.

