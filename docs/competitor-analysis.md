# Competitor analysis

Public documentation reviewed on 2026-12-29. Government service features below are documented by their operators. Commercial product features are vendor claims. Workflows requiring login, personal information, or submission remain untested.

## Documented capabilities

| Service | Published capabilities | Source |
| --- | --- | --- |
| CPGRAMS | Government grievance filing, tracking by registration ID, and appeals in applicable cases. Its portal excludes complaints sent by email. | [CPGRAMS portal](https://pgportal.gov.in/Home/), [CPGRAMS FAQ](https://www.pgportal.gov.in/Home/Faq) |
| Samadhan Didi | CPGRAMS assistant built with Digital India BHASHINI. The government reports voice or text intake in 22 scheduled languages and filing without prior knowledge of the ministry or category. | [Press Information Bureau year-end review](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2352576&lang=2&reg=48) |
| Tamil Nadu CM Helpline | Tamil and English intake, phone, portal, mobile app, email and post, assignment to government offices, status updates and follow-up options. | [CM Helpline FAQ](https://cmhelpline.tnega.org/portal/en/kb/articles/tamil-nadu-cm-helpline-faqs) |
| GCC Public Grievance System and Namma Chennai | GCC publishes phone, online and paper intake with complaint-number lookup. Namma Chennai describes category-specific reporting and tracking for issues such as potholes, storm-water drains, waste and streetlights. | [GCC grievance portal](https://erp.chennaicorporation.gov.in/pgr/), [Chennai Smart City Limited](https://cscl.co.in/index.php/namma-chennai-app) |
| Nyaykar and DotIAM | Nyaykar advertises generated complaint letters, downloadable PDFs, email copy, filing guidance, and follow-up letters. DotIAM advertises form-based complaint letters for email or post and includes government offices as a category. | [Nyaykar](https://www.nyaykar.in/), [DotIAM complaint letter generator](https://tools.dotiam.com/ai-complaint-letter) |
| Mobile Vaani | Gram Vaani describes phone-based interactive voice recording and community or volunteer-assisted grievance follow-up. | [Gram Vaani project account](https://gramvaani.org/leveraging-participatory-media-for-grievance-redressal/), [ICTD paper](https://doi.org/10.1145/3136560.3136574) |
| Law Sarathi | Vendor describes complaint drafting from chat, form input, or uploaded documents, including replies, in a consumer and legal workflow. | [Law Sarathi](https://lawsarathi.in/) |

## Open questions and proposed differentiators

The features below are product hypotheses. Public documentation gives evidence of overlap. Establish comparative usefulness with task observation.

| Dimension | Open question | CivicVoice AI proposal |
| --- | --- | --- |
| Zero typing and assisted use | Can residents confirm or correct a misheard name, location, or date without typing? Where do helpers intervene? | Spoken confirmation and re-recording with citizen approval in both independent and assisted use |
| Multiple channels and printed petitions | When do residents benefit from a reusable petition alongside official phone, portal and paper intake? What will the office actually accept? | One checked draft with channel-specific instructions and readable Tamil print export |
| Local routing | Who handles the case when the ward is unclear or another agency owns the road or pipe? | Scope rules to verified service ownership and provide a sourced fallback when ownership is unclear |
| Evidence management | What evidence is useful at intake and which records should stay private? | Begin with citizen-stated evidence references. Later test private attachment preview, removal, and scoped disclosure |
| Government replies | Can a citizen understand what a reply requires and find the underlying passage or deadline? | Later provide spoken plain-language explanations with source excerpts and confirmation of uncertain dates |
| Follow-up | Do residents have an official reference and know when and how to use it? | Store a user-controlled note and reference and guide them back to the official channel. Consider reminders and follow-up letters later |

The proposed pilot combines voice-based fact correction, a reusable Tamil civic petition, and a source-backed local handoff. Voice, PDF export, routing, and follow-up each have precedents. Whether this combination helps a resident solve a specific task is still open.
