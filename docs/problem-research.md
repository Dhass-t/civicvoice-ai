# Problem research

Desk research reviewed on 2026-12-29. The proposed discovery population is residents within Greater Chennai Corporation (GCC) limits who prefer spoken Tamil or English for reporting a local service issue, and people who help them. We have no local interview or usability evidence yet.

## Research findings

- **Limited literacy and assistance.** A 2017 ICTD study of rural welfare grievances reported difficulties navigating helplines, supplying actionable details, and tracking registered complaints. It studied a different population and period. The study supports asking Chennai residents about those tasks without assuming the findings transfer. [Chakraborty, Ahmad and Seth](https://doi.org/10.1145/3136560.3136574), [author copy](https://www.cse.iitd.ernet.in/~aseth/civilsocietygrievanceredressal.pdf#page=1)
- **Language and zero typing.** The Tamil Nadu CM Helpline accepts Tamil and English and provides phone intake. DARPG documents spoken grievance filing through Samadhan Didi in 22 scheduled languages. The public descriptions reviewed do not establish whether a Tamil speaker can correct a misheard landmark, review the full draft, or complete any authentication step without typing. [CM Helpline FAQ](https://cmhelpline.tnega.org/portal/en/kb/articles/tamil-nadu-cm-helpline-faqs), [PIB year-end review](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2352576&lang=2&reg=48)
- **Local forms and department selection.** GCC's online form shows a mobile OTP, location selections and complaint type. The CM Helpline recommends selecting a department and documents a generic category and phone intake when it is unclear. Samadhan Didi allows filing without knowing the responsible ministry or category. These are different entry points and coverage contexts. [GCC registration form](https://erp.chennaicorporation.gov.in/pgr/citizen/BeforeReg.do), [CM Helpline FAQ](https://cmhelpline.tnega.org/portal/en/kb/articles/tamil-nadu-cm-helpline-faqs), [PIB launch release](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2266985&lang=1&reg=3)
- **Paper intake.** GCC publishes a paper grievance route and CPGRAMS documents plain-paper postal submissions. Paper intake and preparing a reusable petition are separate tasks. Office-specific formatting, signature, and receipt expectations for this pilot still need checking. [GCC grievance portal](https://erp.chennaicorporation.gov.in/pgr/), [CPGRAMS FAQ](https://pgportal.gov.in/Home/Faq)
- **Replies and follow-up.** DARPG guidance calls for reasons when a grievance is rejected and covers interim replies and requests for missing information. Tamil Nadu's FAQ describes an appeal or a phone request to reopen an eligible case. The need for help understanding replies and deadlines in the Chennai pilot remains an open question. [DARPG closure guidance](https://pgportal.gov.in/Home/Preview/Q29tcHJlaGVuc2l2ZUd1aWRlbGluZXNGb3JIYW5kbGluZ1RoZVB1YmxpY0dyaWV2YW5jZXMucGRm#page=4), [DARPG handling procedures](https://www.pgportal.gov.in/Home/Preview/Q29tcHJlaGVuc2l2ZUd1aWRlbGluZXNGb3JIYW5kbGluZ1RoZVB1YmxpY0dyaWV2YW5jZXMucGRm#page=9), [CM Helpline FAQ](https://cmhelpline.tnega.org/portal/en/kb/articles/tamil-nadu-cm-helpline-faqs)

See the [competitor analysis](competitor-analysis.md) for overlap and evidence limits.

## Planning assumptions

Start discovery around streetlight outages and missed household waste collection. Recruit for differences in reading comfort, phone access, and assistance needs. Treat the respective GCC intake channels as candidates, subject to checking coverage, jurisdiction and paper requirements. Use synthetic scenarios in task observations.

## Unvalidated hypotheses and decisions

| Hypothesis | How to validate | Decision if it fails |
| --- | --- | --- |
| A reviewed petition is useful when a phone call or an app already works | Interview residents about their last actual case and compare the value of a retained draft with their existing process | Focus on assisted or paper cases if value is concentrated there |
| The resident can correct Tamil speech errors without typing | On common Android phones, test a synthetic case with a misheard street or landmark, including some Tamil-English switching | Keep Tamil and English explicit, narrow mixed-speech support and provide repeat recording plus the text alternative |
| The resident can provide enough location detail to choose a local channel | Verify handling of pilot categories and observe how residents describe ambiguous landmarks, ownership and locations near the boundary | Offer a verified general channel with an explanation when specific ownership is unclear |
| A readable Tamil PDF is usable for paper intake | Print a synthetic petition, ask a fluent Tamil reader to check it, and verify format and receipt expectations with public instructions or office staff | Fix rendering before calling export ready and offer confirmed portal or phone instructions when paper requirements are uncertain |
| Citizens understand who receives data and what each status means | Ask users to explain who sees the draft, who submits it, and what proof they would expect | Clarify the handoff and require explicit review before moving beyond a draft |
| A spoken reply summary helps residents identify the next action | Compare a fictional notice with a source-linked plain-language version. Ask participants to explain the request, deadline if present, and where they would respond | Keep official-channel follow-up instructions and defer reply automation |

Use the [hypothesized personas](user-personas.md), [interview questions](user-interview-questions.md), and [success measures](success-metrics.md) to test these expectations.

## One-month MVP proposal

Pilot geography is **Greater Chennai Corporation limits**. Official sources identify a complaint channel for streetlights and describe household waste collection as a GCC service. Confirm precise category mapping and paper requirements before release. [GCC streetlight notice](https://www.chennaicorporation.gov.in/news/news_20261214_2.pdf#page=2), [GCC Solid Waste Management](https://www.chennaicorporation.gov.in/gcc/department/solid-waste-management/), [GCC grievance portal](https://erp.chennaicorporation.gov.in/pgr/)

1. **Intake and review.** Mobile-first Tamil or English voice intake with spoken instructions, recording controls, accessible text fallback, one follow-up at a time, and spoken readback and correction. Collect only sender fields needed for the chosen channel. Confirm location, issue, duration if known, requested action, and any volunteered prior complaint or evidence references. Preserve unknowns and use confirmation before export.
2. **Routing and petition.** Match confirmed geography and issue to sourced rules. Explain uncertainty and suggest an official fallback such as GCC's general intake or the Tamil Nadu CM Helpline when appropriate. Export a bilingual-capable printable PDF in the selected language with embedded Tamil fonts tested on screen and on paper. Make official portal, phone, and paper handoff instructions available.
3. **Follow-up and demo.** Keep a deletable draft and a citizen-maintained submission note with an optional acknowledgement reference. Mark any demo submission as simulated. Provide a synthetic end-to-end demonstration and a runnable release. Show where the citizen can check the official case, using the reference they received.

Gate road maintenance, drinking water, and drainage or sanitation on verified ownership and routing tests. Within drainage, verify storm-water drains separately from sewerage. Defer email sending, evidence uploads, government reply analysis, automated reminders, and full status integrations. Mixed speech is a test case and a conditional feature. Evidence references in the petition can be described by the citizen without uploading files.
