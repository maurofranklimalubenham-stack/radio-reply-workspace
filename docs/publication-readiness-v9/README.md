# SupportPilot AI — v9 publication-readiness package

Prepared 6 December 2026. This is a local approval package; it has not changed the public Devpost project, the app distribution settings, Jira, or any video export.

## Resolved: judge installation access

- Atlassian Developer Console lists SupportPilot AI as **Sharing with anyone**.
- The production Forge environment is deployed. The last read-only Forge CLI inventory found production version 6 installed on **supportpilot-judge-test.atlassian.net** and **supportpilot-mauro.atlassian.net**.
- The existing installation link in the project README has the SupportPilot app ID, requests Jira, includes a signature, and returned HTTP 200 with the Developer Console page title. The link is included in devpost-description.md; its signed query is intentionally kept there, not repeated in this summary.
- Atlassian documents that **Sharing** permits any Atlassian user with the installation link to install, provided they are a site admin. This is the appropriate sharing mode for judges outside the app owner's organization.
- No new link was generated, because that would invalidate the previous link. No install flow was completed and no independent judge-owned site was used, so an actual third-party installation remains unverified.

Official references: [Forge distribution and installation links](https://developer.atlassian.com/platform/forge/distribute-your-apps/) and [Codegeist 2026 rules](https://codegeist2026.devpost.com/rules).

## Resolved: public wording and evidence boundary

The current published Devpost project is still the version last updated on 4 December. It uses the older YouTube video HODxgo1k9ko, shows the GitHub repository as its website, has no direct app-install link in the description, and contains broad privacy wording (“no data leaves Atlassian cloud” / “the app stores no data”). The replacement draft corrects these claims and adds the existing installation link.

The draft distinguishes the implemented Forge MCP tools from the video: **the v9 MCP cards are labelled illustrative and do not show a live MCP call, approval, publication, or API response.** A controlled internal-note publication and Jira API visibility check for a prior test are recorded in the local MCP evidence inventory and Codex execution history, but no public-ready visual recording of that run exists. Rovo is a separate integration; its redacted test-site captures are not MCP evidence.

See:

- [Revised Devpost description](devpost-description.md)
- [Feature and evidence matrix](evidence-matrix.md)
- [v9 objective review](v9-review.md)
- [Eligibility clarification email](eligibility-email.md)

## User actions still required

1. Send the eligibility question in eligibility-email.md to Devpost support. Do not attach the tax or identity document.
2. Listen to the complete v9 mix and review the full video, captions, and every frame for sensitive data. Confirm that the selected instrumental is original or licensed for public use. The current render is a review candidate, not audio-approved.
3. If eligible and satisfied with the review, publish the approved video publicly on YouTube, then update the Devpost video field and paste the prepared description. The current public page still has the older video.
4. Optionally ask an Atlassian site admin outside the owner's organization to exercise the installation link on a disposable JSM Cloud site. This would verify an independent installation; no such test was performed here.

## Change and preservation record

Only this new directory was created. No tests were run. No code, Forge settings, installed versions, Jira issues/comments, Devpost content, v7, original v8 project, or existing v9 MP4 was changed.

## Exact installation-link procedure (no change performed)

The app is already deployed to production, sharing is already enabled as **Sharing with anyone**, and the current Jira installation link is already present in the README and the local Devpost draft. No generation action is required now.

If the app is no longer shared or no link appears: open the app in Atlassian Developer Console, select **Distribution**, choose **Edit** under Distribution controls, select **Sharing** (not Sharing within organization), fill in the app details, save, select **Jira** as the install product, and copy the generated installation link. The app is already shared and the current link already exists, so this procedure is not needed now. Only if Atlassian confirms the current link is invalid, use **Generate new link** in Distribution and replace the old link everywhere. Atlassian states that generating a replacement disables the previous link and cannot be undone, so do not use it just to refresh the link.

The project planning file docs/video-v8-planning/00-editing-decisions.md predates this render and still says no MP4 was exported; that statement is stale for the current v9 candidate. It was left untouched to preserve the existing planning history.

