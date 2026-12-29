# Problem research

Desk research completed on 2026-12-29. Local user research is pending.

## Problem and evidence

A resident who can explain a neighbourhood problem aloud may still need help identifying the responsible service, gathering the details an office needs, preparing a petition, and following up. Our working hypothesis is that a resident-reviewed document and a clear local handoff would help in cases where an existing call or complaint form feels insufficient.

- A 2017 ICTD study on rural India documented obstacles including gathering information for actionable complaints and following the progress of registered cases. It studied a different population and setting from this pilot. [Chakraborty, Ahmad and Seth](https://doi.org/10.1145/3136560.3136574), [author copy](https://www.cse.iitd.ac.in/~dipanjan/misc/ictd17-paper-draft.pdf)
- The Greater Chennai Corporation (GCC) online registration form requests a mobile number, an OTP, and street details. The GCC public grievance portal also publishes phone and paper channels and status lookup with a complaint number. This establishes multiple official routes and concrete requirements for the online route. [GCC registration form](https://erp.chennaicorporation.gov.in/pgr/citizen/BeforeReg.do), [GCC grievance portal](https://erp.chennaicorporation.gov.in/pgr/)
- The Tamil Nadu CM Helpline FAQ lists Tamil and English intake, phone and other submission channels, and tracking through a grievance ID. A direct call is an important baseline for the pilot. [CM Helpline FAQ](https://cmhelpline.tnega.org/portal/en/kb/articles/tamil-nadu-cm-helpline-faqs)

## Proposed personas

These are hypotheses for recruitment and design. They describe possible needs and have yet to be validated in Chennai.

| Persona hypothesis | Goal | What to validate |
| --- | --- | --- |
| Tamil-speaking resident who prefers speaking to typing | Explain a streetlight outage, hear the draft, and confirm the landmark without typing | Whether spoken guidance and correction are sufficient on a phone they use |
| Resident with intermittent data or a shared phone | Capture the location of uncollected rubbish and take away a printable copy | Whether unreliable connections, privacy, or access to printing dictate another channel |
| Trusted helper assisting a resident | Help prepare or print the complaint while the resident controls what goes into it | Who usually operates the phone, verifies wording, and keeps the receipt |

## Highest-risk assumptions

| Risk | How to validate | Decision if it fails |
| --- | --- | --- |
| A reviewed petition is useful when a phone call or an app already works | Interview residents about their last actual case and compare the value of a retained draft with their existing process | Focus on assisted or paper cases if value is concentrated there |
| The resident can correct Tamil speech errors without typing | On common Android phones, test a synthetic case with a misheard street or landmark, including some Tamil-English switching | Keep Tamil and English explicit, narrow mixed-speech support and provide repeat recording plus the text alternative |
| The app can confidently identify the right local channel | Verify handling of pilot categories and test uncertain ownership and out-of-bound locations | Offer a verified general channel with an explanation when specific ownership is unclear |
| A readable Tamil PDF is usable for paper intake | Print a synthetic petition, ask a fluent Tamil reader to check it, and verify format and receipt expectations with public instructions or office staff | Fix rendering before calling export ready and offer confirmed portal or phone instructions when paper requirements are uncertain |
| Citizens understand who receives data and what each status means | Ask users to explain who sees the draft, who submits it, and what proof they would expect | Clarify the handoff and require explicit review before moving beyond a draft |

## One-month MVP proposal

Pilot geography is **Greater Chennai Corporation limits**. Treat streetlight outages and garbage collection as the two default cases. Official listings identify GCC contacts for non-working streetlights and street cleaning, and its public grievance portal documents phone, web, and paper options. Confirm precise category mapping and paper requirements before release. [GCC complaints directory](https://portal.chennaicorporation.gov.in/gcc/complaints/), [GCC grievance portal](https://erp.chennaicorporation.gov.in/pgr/)

1. **Intake and review.** Mobile-first Tamil or English voice intake with spoken instructions, recording controls, accessible text fallback, one follow-up at a time, and spoken readback and correction. Collect only sender fields needed for the chosen channel. Confirm location, issue, duration if known, requested action, and any volunteered prior complaint or evidence references. Preserve unknowns and use confirmation before export.
2. **Routing and petition.** Match confirmed geography and issue to sourced rules. Explain uncertainty and suggest an official fallback such as GCC's general intake or the Tamil Nadu CM Helpline when appropriate. Export a bilingual-capable printable PDF in the selected language with embedded Tamil fonts tested on screen and on paper. Make official portal, phone, and paper handoff instructions available.
3. **Follow-up and demo.** Keep a deletable draft and a citizen-maintained submission note with an optional acknowledgement reference. Mark any demo submission as simulated. Provide a synthetic end-to-end demonstration and a runnable release. Show where the citizen can check the official case, using the reference they received.

Gate road maintenance, drinking water, and drainage or sanitation on verified ownership and routing tests. Within drainage, verify storm-water drains separately from sewerage. Defer email sending, evidence uploads, government reply analysis, automated reminders, and full status integrations. Mixed speech is a test case and a conditional feature. Evidence references in the petition can be described by the citizen without uploading files.

Plan to measure completion without typing, corrections of critical facts, safe routing on ambiguous cases, and Tamil PDF readability before reporting results. Use a held-out synthetic set for systematic routing and extraction checks. Report participant observations, mock outcomes, and any approved live-model evaluation independently.
