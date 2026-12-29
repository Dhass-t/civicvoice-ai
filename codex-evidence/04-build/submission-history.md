# Assisted submission and complaint history · 2026-12-29

The request was to prepare verified email, portal and paper handoffs, keep a local complaint history with explicit submission confirmation, record acknowledgement numbers and follow-up dates, generate follow-up petitions, and provide a clearly labelled demonstration. Implementation commit `b5e3fd9`.

## Verified handoffs

The [directory](../../src/lib/directory.json) applies a verification date and review deadline of 2027-03-29. The [handoff lookup](../../src/lib/routing.ts) rechecks eligibility by date when a saved petition is opened.

| Channel | Verified route |
| --- | --- |
| Greater Chennai Corporation | The grievance portal accepts online complaints and gives a complaint number. The portal also lists a paper route to the Commissioner at Ripon Building. [GCC grievance portal](https://erp.chennaicorporation.gov.in/pgr/), [Registration form](https://erp.chennaicorporation.gov.in/pgr/citizen/BeforeReg.do) |
| Chennai Metrowater | The Grievance Management System offers complaint registration and status lookup. The pilot scopes this route to drinking water and sewer complaints with a confirmed operator. [Metrowater grievance system](https://www.cms-cmwssb.tn.gov.in/) |
| Tamil Nadu CM Helpline | The helpline accepts grievances through its portal and at `cmhelpline@tn.gov.in`. The statewide email option is labelled by office and scope when a matched agency has no verified grievance mailbox in the directory. [CM Helpline accepted methods](https://cmhelpline.tnega.org/portal/en/kb/articles/about-us), [Portal guidance](https://cmhelpline.tnega.org/portal/en/kb/articles/tamil-nadu-cm-helpline-faqs) |

The [email composer](../../src/components/submission-help.tsx) fills the verified recipient, localized subject and petition body. It offers a user-initiated `mailto:` handoff, with the full fields available for manual copy if the link would be too long. Instructions reuse browser Save as PDF and explain manual attachment. The physical route reuses the approved A4 document and tells residents to retain their copy and any receipt. Opening a composer, portal or print dialog leaves the status unchanged. No complaint was sent during development or verification. [RFC 6068](https://www.rfc-editor.org/rfc/rfc6068)

## Storage and status

The [IndexedDB store](../../src/lib/complaint-store.ts) saves only on explicit request. A revision check and write or deletion share one transaction. Stale writes are rejected and the user can reload the saved list. A record groups its petition, events, acknowledgement and reminder so deletion removes them together. Records inactive for 90 days are purged the next time history opens. Downloaded PDFs are managed by the resident. [MDN IndexedDB transactions](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB)

The [state model](../../src/lib/complaint-history.ts) has Draft, Ready, Submitted, Acknowledged, In Progress, Resolved and Follow-up Required. Ready requires an approved petition. Recording Submitted requires a chosen method and the user's explicit report. Acknowledgement needs a separately confirmed number. Adding it later preserves In Progress or Resolved. Subsequent status changes are user reports. A reminder appears in history on or after its date and clears on resolution. Follow-up previews reuse saved facts and the current acknowledgement number if supplied. They can be edited, reviewed and printed separately from the original.

Demonstration mode starts with a fictional complaint. Its history is separate from personal history, events are labelled simulated, and PDFs carry a demonstration warning. The demo composer uses an example address and the demo does not launch a mail app or government portal.

## Verification and limits

- Lint, type checking, 30 Node tests, the static production build and Git whitespace checks passed. [State tests](../../tests/history.test.mjs) check all 49 status pairs, status provenance, invalid inputs, directory expiry, Unicode email encoding, reminder boundaries and follow-up facts.
- Chrome 159.0.8154.113 and Edge 159.0.4402.78 passed the [browser suite](../../tests/submission_history.py) at 390 CSS pixels. It covered the seven-state demo lifecycle, simulated and personal acknowledgement provenance, intercepted composer handoff, verified portal and paper guidance, follow-up PDF marking, record reload, the stale-revision guard across tabs, deletion and retention purge. The first run located both the Next.js route announcer and the history error as alerts. Scoping the assertion to the history message resolved the test failure.
- The print regression checks reproduced the one-page English and four-page Tamil A4 PDFs with embedded fonts. The prior Tamil PDF text extraction limitation remains. [Petition verification](petition-generation.md)
- Only synthetic records were used. Browser tests prevented external requests and intercepted the email link. Physical delivery, actual mail-client behavior and official portal acceptance were not exercised end to end. Reminders appear while using the history view. Follow-up drafts stay in memory until printed or saved as PDFs. Fluent-reader, assistive technology and target-device checks remain pending.
