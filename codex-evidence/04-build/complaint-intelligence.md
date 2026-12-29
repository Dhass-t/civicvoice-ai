# Complaint intelligence · 2026-12-29

Request summary — extract bilingual and mixed complaint facts, guide missing answers and corrections, verify routing and measure synthetic classification. Implementation commit `53ab8ea` follows browser speech `b5a5c9d`.

## What runs

[Draft engine](../../src/lib/draft.ts) combines Unicode normalization, multilingual phrase matching, explicit span extraction and a deterministic state machine. No learned complaint classifier, model download, external inference or paid API was used. No validated local multilingual classifier was identified in the project. The earlier Whisper experiment concerned transcription. Browser speech services can still process speech or readback remotely as disclosed in the UI.

The description preserves the user's narrative. Candidates cover category, location, district, authority, duration, reference and requested action. Multiple category matches trigger a choice. Zero matches trigger clarification including an unsure option. Unknown optional values remain blank. The flow asks for a service explicitly. Answers to free-text questions can use speech or typing. Category and service choices require a button selection. Review permits individual edits. Changing the narrative restarts extraction with a warning. Changing the location, district, authority or category clears service selection. Only confirmed state can expose a route. Nothing is submitted or saved persistently.

## Verified sources and boundaries

The [directory](../../src/lib/directory.json) contains phone channels checked on 2026-12-29. Review before 2027-03-29, a project maintenance interval. [Routing](../../src/lib/routing.ts) suppresses expired entries by device date.

- The [GCC grievance portal](https://erp.chennaicorporation.gov.in/pgr/) gives 1913 for registration. The [municipal assessment, page 126](https://chennaicorporation.gov.in/gcc/media/ESSA%20Chennai%20PforR%2010Mar2021%20CLEAN.pdf#page=126) describes streetlights, roads, garbage and storm drainage complaints.
- The [Metrowater complaint portal](https://www.cms-cmwssb.tn.gov.in/) lists 044 45674567. The [service assessment, page 41](https://mtcbus.tn.gov.in/asset/forms/EssaReport2021.pdf#page=41) covers water supply and sewage complaints.
- The [CM Helpline FAQ](https://cmhelpline.tnega.org/portal/en/kb/articles/tamil-nadu-cm-helpline-faqs) confirms 1100. This is shown as general Tamil Nadu guidance when a department cannot be resolved.

Direct suggestions require Chennai district, GCC area, an eligible category and user-confirmed service. Some conflicting ownership terms block direct routing. The dated assessments support agency scope only. Asset ownership, actual call handling, ward boundaries and acceptance of any specific petition are unverified. No calls were made.

## Checks

Run `npm test` on Node 22.14. All 17 tests passed, including four engine tests covering classification, extraction, state changes and routing. The runner warns about experimental TypeScript stripping and module detection. Lint, typecheck and static production build passed. Fixed an unexported event type, JSON empty-array inference and a UTF-8 byte-order mark rejected by Turbopack.

[Fixtures](../../tests/complaints.mjs) and [measurement](../../tests/intelligence.test.mjs) use exact expected outcome per synthetic text, including ambiguous and unsupported outcomes.

| Group | Correct / total |
| --- | --- |
| Drinking water, streetlights, garbage, drainage | 6/6 each |
| Roads | 5/6 |
| Ambiguous and unsupported | 6/6 each |
| English | 13/14 |
| Tamil | 14/14 |
| Mixed | 14/14 |
| Overall | 41/42 (97.6%) |

“The tarmac is crumbling” returned unsupported and prompted clarification. These hand-authored regression examples overlap rule vocabulary. They provide no independent estimate of field accuracy, speech quality or extraction accuracy. Negation, dialect, place names, multi-clause text and mixed transliteration can yield incorrect spans or missed categories. Validate with independently labelled, consented samples before considering a local model.

A temporary Python loopback harness exercised headless Chrome 159 at 320 CSS pixels on the export. Keyboard skip focus, typed drainage intake, storm selection, review, 1913, correction to sewer, hiding the old number and reconfirmation showing Metrowater passed. UTF-8 console mode fixed the initial arrow-print error. The server logged a missing favicon and a connection reset on browser shutdown. No real microphone, phone, screen reader or participant checks were performed.
