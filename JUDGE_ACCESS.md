# SupportPilot AI — Judge Access Guide

This document provides Codegeist 2026 judges with the information needed to
test SupportPilot AI on a dedicated Jira Service Management site.

## Installation link

**[Install SupportPilot AI on your Jira site](https://developer.atlassian.com/console/install/1cbc8ec6-d4e4-403e-a044-b137f10f2cf7?signature=AYABeKrH6ak%2BioKrn7%2FBZNmjWsQAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBF%2BZf3KsvDnjEy2dkfldCagAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDHgfgnFGJ6OTf0QY%2FQIBEIA718Hf8GYA5ifMeyF4t3zoTnpVWtH9Re1%2FKU6wrD8WhushXWOinIsjvwZ62b851xgADHq6PwZQngtkOzkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEKQqC%2ByQrz%2FkJ4nQAPV9KEAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMwj1YKrqgWx3d77%2BLAgEQgDtO87lJVEmHAdrNv%2FYl3v7d0SQbOYJwwf5NfAzKg4nwAPzY2q3Jhs4jr8gXTHZoORKxkQ95xG9eNXscXgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAQF5CkKzuq7BuVAtoCppP9sAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzSywD%2FgYkIilE8omgCARCAO7IFteCczmhkw%2Bn9o8nHXgJXfgdQlZoSdVhLPylQNq%2FQFP3FTxOb3GynTho0blE1rJWG0Qfb0I3u%2BMonAgAAAAAMAAAQAAAAAAAAAAAAAAAAAGA%2F%2FWzGy7MPmZj2fAWkXmb%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJwftDWKEXeDK7%2FG3%2BEI2gGpF%2FUajhPddR7gmt6ADTRhNpZP4ljMMZclEWgmD389GFPPHcUz%2FqKGo7nFFgCwK%2FGkZI%3D&product=jira)**

You install it on **your own** Jira Service Management site. You do not need
access to the developer's site. A Jira site admin clicks the link above, selects
their site, and clicks **Install**. Nothing else to configure.

For the full test guide, follow **Path A** in `README.md`.

---

> **Distribution status:** `Sharing with anyone` — confirmed in the Atlassian
> Developer Console on 11 December 2026. Any Atlassian site admin can install
> this app using the link above. No changes to distribution settings are needed.
>
> **Forge deploy version:** 6 — Forge's installation/deployment revision,
> confirmed via `forge install list -e production` on 11 December 2026.
> Installed and up-to-date on both developer test sites. Last deployed to
> production: 10 December 2026 16:21 UTC.
>
> **Functional app version:** 9.6.0 — the last documented release, as recorded
> in `CHANGELOG.md`. This is the version the developer deployed to production;
> independent verification of the currently installed build was not performed.
> This semantic version is separate from Forge's deploy revision; Forge version 6
> and app version 9.6.0 describe different versioning dimensions.

---

## Option A — Install on your own site (recommended)

You need a Jira Service Management Cloud site where you are a site admin.
If you don't have one, create a free one at
[Atlassian Cloud for developers](https://go.atlassian.com/cloud-dev).

Follow **Path A** in `README.md` (the primary test path, ~15 minutes).

No credentials from this file are needed for Option A.

---

## Option B — Use the dedicated demo site (if provided)

> **Status:** not provisioned. Option A (install on your own site) is the
> recommended path for all judges.
>
> If a shared demo site is made available, access details will be sent
> through a private channel (Devpost messaging), not published in this file.

---

## Security notes for judges

- Use a separate browser profile or private window for the customer account.
  One browser keeps only one Atlassian sign-in per site.
- If you encounter unexpected access or data, stop and contact the project
  owner via Devpost.
- Demo accounts, if provided, have no access to billing, user management or
  app configuration.

---

## Contact

Project page: [Devpost — SupportPilot AI](https://devpost.com/software/supportpilot-ai-w4mz2d)

For access issues during judging, use the Devpost messaging system.

---

*This file contains no secrets.*

*This file will never contain Option B credentials. Any future demo access
will be provided only through a secure private channel.*
