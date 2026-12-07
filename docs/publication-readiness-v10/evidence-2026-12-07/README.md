# Internal-note functional test — 2026-12-07

Site: the judge test site (production installation of SupportPilot, major version 6). Request: **IT-16**, a synthetic test request ("VPN drops every few minutes when I work from home"), raised by the site owner's own test account. No real customer data. No public comment was posted.

## Steps and results (times UTC)

| # | Step | Result |
|---|---|---|
| 1 | Baseline: `GET /rest/servicedeskapi/request/IT-16/comment` | 1 comment: `10018`, `public: false` (from 2026-12-03) |
| 2 | In the IT-16 SupportPilot panel, replaced the draft with a marked test text ("SYNTHETIC TEST 2026-12-07 - internal-note visibility check for SupportPilot v6. …") and clicked **Post as internal note** | panel accepted; comment created at 15:52:17 |
| 3 | `GET /rest/servicedeskapi/request/IT-16/comment` | 2 comments: `10018` and new **`10057`, `public: false`** |
| 4 | `GET /rest/api/3/issue/IT-16/comment/10057` | author display name "SupportPilot AI", **`accountType: app`** (posted through the app, `asApp()`), **`jsdPublic: false`** |
| 5 | `GET /rest/servicedeskapi/request/IT-16/comment?public=true&internal=false` (the customer-visible set) | **0 comments** |
| 6 | Agent view: Jira issue view of IT-16 | note `10057` shown with the internal-note styling (yellow background, lock icon), signed in as an agent — `01-agent-view-IT-16-internal-note-redacted.png` |
| 7 | Customer portal: `/servicedesk/customer/portal/1/IT-16` | Activity section empty: neither `10057` nor `10018` appears — `02-portal-view-IT-16-no-comments-redacted.png`, `02b-portal-view-IT-16-top-redacted.png` |
| 8 | Positive control, portal of IT-17 | the portal shows exactly IT-17's 3 public comments (`10019`, `10020`, `10021`) and hides its 2 internal ones (`10022`, `10023`, per the same API). So the portal renders comments and filters by visibility, and IT-16's empty list is a real result, not a loading gap. |

## Limits of this evidence

- The portal was viewed by the account that raised IT-16 (its customer on the portal). That account also has agent rights on the site. The portal shows only public comments to every viewer, as the IT-17 control confirms. But no separate customer-only account was used.
- "Approve and reply to customer" (a public reply) was **not** run in this test: this round's rules forbid public comments. The IT-17 portal already shows SupportPilot public replies from earlier runs, including `10021` at 2026-12-04 22:19, after the version 6 deploy (21:20).
- Comment `10057` stays on IT-16 as the test record. It is internal and was not deleted.

## Files

| File | SHA-256 |
|---|---|
| `01-agent-view-IT-16-internal-note-redacted.png` | `4df9e9962ca4e29585fac19edf313f06518ba039ffa55392c6b8158bc04d46cc` |
| `02-portal-view-IT-16-no-comments-redacted.png` | `02c0ef86955bf78c2bb69718a49de123531705b6761b9eab454af0e1b1f8820b` |
| `02b-portal-view-IT-16-top-redacted.png` | `b1a45d00b7d472c828a246eeebd614b601f636e3170311309ac88c82d04df746` |

Redactions: names and avatars covered with grey boxes, and the approver account ID line covered with "APPROVER ID REDACTED". The unredacted browser captures were not copied into the repository.
