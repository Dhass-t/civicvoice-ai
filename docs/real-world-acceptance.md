# Step 28 · release acceptance

**Local candidate. Physical acceptance is open.** The published application still uses `5765f91`. These results concern synthetic data and the local static export.

| Owner report | Baseline observation | Candidate evidence |
| --- | --- | --- |
| “3 to 4 years” became “324” | Extracting “Streetlight failed at Sample Road for 3 to 4 years, Melur Corporation, Madurai district.” returned an empty duration. A dedicated duration answer of “324” was accepted literally. No audio or browser event trace reproduced the transformation itself. | Range tests preserve 3–4 years, reject a bare number at the duration question and retain house 324. Interim and repeated event tests cover the adapter. |
| Informal petition | Template copied the description verbatim and lacked a petition title, signature name and place line. | Controlled Tamil opening, dated letter, specific subject when sender and request are present, optional references and enclosures, closing and signature space. [Writing standard](petition-writing-standard.md) |
| Empty From | Confirmed draft always initialized sender to an empty string. | Sender review supports dictated name and home address. Skipping details leaves a visible incomplete-draft notice. The affected street remains separate. |
| Melur Corporation | Same baseline example returned the state general route. | Alias suggestion and explicit municipal ownership confirmation produced the Commissioner, Thiruvathavur Road, Madurai district, PIN 625106, with the official office contact. [Authority coverage](authority-resolution.md) |
| Zero-byte mobile PDF | Published code called browser print. The app produced no downloadable PDF Blob. Prior browser PDF tests exercised the rendering engine. Owner's empty file was unavailable. | Dedicated per-page PDF generation and strict parsing of actual downloaded files. Native phone saving and opening remain pending. [PDF reliability](pdf-reliability.md) |

## Checks and observed failures

The original 65 Node tests are retained. Additional parameterized cases cover 40 number/context fixtures plus named examples, 30 bilingual extraction combinations, 20 field correction cases, 30 routing combinations and 35 letter checks (20 Tamil and 15 English). Additional cases exercise review corrections, interim events, ambiguity and authority types. Counts include shared patterns across categories. They are developer-written fixtures.

The first Chromium regression run passed 16/19. Moving the reference before the body invalidated a generic section locator. The verified postal address appeared in both preview and handoff, making an unscoped selector ambiguous. The revised assertions check the body and both addresses. The next run found the expanded English print layout took two pages. Print spacing was tightened while keeping 11.5 pt type and A4 margins. The original one-page assertion was retained. A WebKit check blocked its own Blob fetch. The harness now captures MIME at object URL creation and parses the independently downloaded file.

Ten synthetic browser journeys cover five categories in both languages. The recognizer supplies the complaint, location, district, sender name and residential address. Residents still tap controls to confirm ownership, skip optional facts, approve and download. Tests reopen actual PDF files. Tamil long fixtures exercise repeated edits, reapproval and page breaks. No real grievance, microphone input or participant responses were used.

The reused classification sets matched 98/100, 32/36 and 20/24. Eligible scripted handoffs remained 89/89. A Node 22 desktop sample ran 480 extraction and petition formatting operations over the separate 24-case corpus at a mean 0.257 ms per operation. Process RSS was 54,882,304 bytes including Node. The local intent classifier source measured 3,028 bytes. These are text-processing measurements. Acoustic quality, energy and device inference costs are unmeasured.

## Manual release gate

Final local results include 232/232 Node checks, lint, types, production build, three classification gates, 19/19 regression scenarios in each of Chromium, Chrome and Edge, and four focused scenarios each in Firefox and WebKit. The ten new journeys passed on Chromium and WebKit. The 15 files per engine passed independent parsing. PDFium rendered 60 pages across 30 files and checked ink bounds. The Tamil fixtures used mobile emulation. [Chromium sizes and pages](../codex-evidence/05-test/step28-chromium-pdfs.json) · [WebKit sizes and pages](../codex-evidence/05-test/step28-webkit-pdfs.json)

Use the [participant checklist](pilot-acceptance.md) with consent and fictional details. Record phone model, OS, browser, language, expected utterance, verbatim recognition, correction, final wording, PDF size, pages and whether the saved file reopened. Do not commit personal information or voice recordings. Reproduce the original incident on the affected device if available. Validate both Tamil and English, contradictory locations, declined sender details, Tamil read-back and an actual third-party PDF viewer. Have a fluent Tamil reader and a receiving office review redacted printed examples. Record a genuine acknowledgement only after a resident independently files.

Broad free-form parsing, verified statewide office addresses, natural administrative Tamil across all dialects, native phone downloads and human acceptance remain incomplete. Keep the production release unchanged pending this evidence.
