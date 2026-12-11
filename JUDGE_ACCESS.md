# SupportPilot AI — Judge Access Guide

This document provides Codegeist 2026 judges with the information needed to
test SupportPilot AI on a dedicated Jira Service Management site.

> **Distribution status:** `Sharing with anyone` — confirmed in the Atlassian
> Developer Console on 11 December 2026. Any Atlassian site admin can install
> this app using the link below. No changes to distribution settings are needed.
>
> **Production version:** 6 — confirmed via `forge install list -e production`
> on 11 December 2026. Installed and up-to-date on both developer test sites.
> Last deployed to production: 10 December 2026 16:21 UTC.

**Installation link:**
[Install SupportPilot AI](https://developer.atlassian.com/console/install/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7?signature=AYABeDAhfVOW7ZuK9dsQUpYTpjEAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBYkCRlOCuPdqTCRE6xbvl6wAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIOrSso%2BGJvG2x377AIBEIA7oPxNWTuioCVZBqWCx5CgH4eBa5GKnhCF2qCCUy5OhjlI70IGN6wj%2Fpl6I4viWSP%2B%2Bd0EBGyMikEEBugAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgETLTEswSx90Q%2BarRGa2yHxAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMxUy5RficEgdNCgF4AgEQgDskUbyD01F5A9DtqgGj5EMDl6VZTGHhmj0T5aFJFLyCcyTKAty2wMVgo4GUBJxP7TXyvrMLKoVR%2BctSMQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAQelBV%2FjzP9p5zjvXntg8BoAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAysFcD0S%2FgPg6wXNXgCARCAO6pBF7g0dTVwwjDyfPpAwLU3rL6NWkjYXa9OZBlsBn%2BRETCI%2BtZPkq3xhIzkZ1a1OH%2BdFl2STnuvVhKBAgAAAAAMAAAQAAAAAAAAAAAAAAAAAH2PJP0sXQdj4tvNWV1Dt07%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJDVKkcqx6O8DilML7sQUIRac%2BEubfEjwV4P7PeiG0jrNbQn50CSAYnJnDaMt%2BhAd8DGnNwQILV5YiUor4NFg%2BitoM%3D&product=jira)

You install it on **your own** Jira Service Management site. You do not need
access to the developer's site. See the full test guide in `README.md`.

---

## Option A — Install on your own site (recommended)

You need a Jira Service Management Cloud site where you are a site admin.
If you don't have one, create a free one at
[Atlassian Cloud for developers](https://go.atlassian.com/cloud-dev).

Follow **Path A** in `README.md` (the primary test path, ~15 minutes).

No credentials from this file are needed for Option A.

---

## Option B — Use the dedicated demo site (if provided)

> **Status:** credentials not yet provisioned.
>
> If the project owner has set up a dedicated demo site for judges, the
> access details will appear below. These are demo-only accounts with no
> access to real customer data or production systems.

### Demo site

| Field | Value |
|---|---|
| Site URL | *(not yet provisioned)* |
| Agent account (email) | *(not yet provisioned)* |
| Agent account (password) | *(not yet provisioned)* |
| Customer account (email) | *(not yet provisioned)* |
| Customer account (password) | *(not yet provisioned)* |

### What these accounts can do

| Account | Role | Can do |
|---|---|---|
| Agent | JSM Service Desk Team | Open requests, use SupportPilot panel, post replies |
| Customer | Portal customer only | Raise requests, read public replies |

### What these accounts cannot do

- Access site administration settings
- Install or uninstall apps
- Read other projects or spaces
- Access any real customer data

### Credential validity

These credentials are valid for the duration of the Codegeist 2026 judging
period. They will be rotated or deactivated after judging closes.

---

## Security notes for judges

- Use a separate browser profile or private window for the customer account.
  One browser keeps only one Atlassian sign-in per site.
- Do not share these credentials outside the judging panel.
- If you encounter unexpected access or data, stop and contact the project
  owner via Devpost.
- These accounts have no access to billing, user management or app
  configuration.

---

## Contact

Project page: [Devpost — SupportPilot AI](https://devpost.com/software/supportpilot-ai-w4mz2d)

For access issues during judging, use the Devpost messaging system.

---

*This file contains no secrets.*

*Credentials for Option B will be added by the project owner before judging
begins, through a separate secure channel or by updating this file in a
private communication to judges.*
