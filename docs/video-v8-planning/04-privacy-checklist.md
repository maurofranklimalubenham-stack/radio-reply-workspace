# v8 privacy and sensitive-data review checklist

Use this before recording, during picture edit, and on the final export.

## Capture

- [ ] Use only the test Jira site and invented test requests.
- [ ] Keep passwords, OAuth consent codes, access/refresh tokens, API tokens, approval IDs, signing material and `.env` contents off-screen and out of narration.
- [ ] Do not show browser address-bar query strings, endpoint parameters, bookmarks, email, account profile, user IDs, notifications, unrelated tabs or other Jira requests.
- [ ] Do not show the body of comment 10023. For the API proof, show only the minimum verified fields: comment ID and `public: false`.
- [ ] Treat past-request sources as potentially containing another customer's public answer. Internal notes are excluded by the app, but eligible public answers are not anonymised. Show only a reviewed, synthetic or otherwise public-safe source; redact customer names, request titles, account IDs and personal details.
- [ ] Keep the proposed reply and request text out of public frames unless separately reviewed and approved for release.
- [ ] If showing the OAuth connection, use a real already-connected status and the caption “Sign-in not recorded.” Never create a sign-in screen.
- [ ] Clearly label the API output as **Jira API — read-only visibility check**. Keep it visually separate from the Jira panel and MCP client.
- [ ] Do not present a normal copilot reply-choice screenshot as an MCP approval screen.

## Visual treatment and narrative

- [ ] Blur requester names, emails, avatars/account identifiers and unrelated issue content in every frame, including motion between frames.
- [ ] Check magnified crops and callout rectangles; zoom can make previously unreadable personal data legible.
- [ ] Use the real UI/image source under each crop. Do not create fake OAuth, MCP, approval or API screens.
- [ ] Label Rovo Agent as a separate integration from the external MCP client.
- [ ] Label the portal-link handoff as an illustration. The SupportPilot QR must point to Devpost and must not be presented as a customer portal link.
- [ ] Do not imply an internal note was sent to the customer. The verified `public: false` result is an internal Jira note.
- [ ] Keep the narration's external-MCP processing qualification. Do not say all customer data remains inside Atlassian when using an external AI client.
- [ ] Keep the retention statement qualified: approval data has a 15-minute TTL; expired records may remain for up to 48 hours before deletion.
- [ ] Keep subtitles faithful to the final voice track and the actual screen. Do not use the current scene-word estimate as exact synchronization.

## Final media review

- [ ] Inspect the complete video frame by frame for emails, names, browser tabs, issue text, API bodies, credentials and transition leaks.
- [ ] Confirm `MCP reply published` appears only in the genuine MCP-client output.
- [ ] Confirm Jira's `public: false` API field is attributed to the API and not mislabelled as a Jira-panel message.
- [ ] Confirm the QR decodes to the SupportPilot Devpost project page and remains clear for at least 12 seconds.
- [ ] Listen to the full mix and verify that the voice remains clear, the API visibility line is audible, and no background track covers speech.
- [ ] Recheck the privacy wording against `README.md` and `forge/README.md` if either changes before export.

