# Project state

**Step 31 production** · [Petition Assistant](https://civicvoice-ai.vercel.app/assistant/) released from `7e5e7da` and `7c72465`. Local production checks passed for English, Tamil and Tanglish. Live generic extraction, directory and mobile-emulated PDF passed on the first release. Vercel confirmed the final correction, but its public browser retest was blocked by automatic review usage limits. [Evidence and limitations](codex-evidence/05-test/step31.md)

**Manual recording in production** · Published `7e1e5eb` on 2 January 2027. The [public assistant](https://civicvoice-ai.vercel.app/assistant/) recorded through a 20-second pause in a synthetic Chrome test. Physical Android, human speech and live Gemini audio acceptance remain open. [Production checks](codex-evidence/07-deploy/manual-recording.md) · [Investigation](codex-evidence/05-test/manual-recording.md)

**Complaint dictation** · Continuous capture and resume for supported browsers, with editable text and explicit stop. Real microphone accuracy remains open. [Checks](codex-evidence/05-test/dictation.md)

**Step 29 PDF follow-up** · Local assistant letters now show the confirmed site and requested action independently of generated prose. Shared downloads use clearer headings and paragraph pagination. [Checks](codex-evidence/05-test/pdf-followup.md)

**Step 29 cloud deployment candidate** uses the official Google SDK behind a same-origin Vercel Function. The default build is a full Next.js build, and offline release checks opt into static export. Public Gemini execution and hosted verification await a key and deployment. [Deployment guide](docs/VERCEL_AI_DEPLOYMENT.md)

**Step 29 local development** adds an optional loopback LLM workflow, independent petition review, multi-issue intake and searchable PDF downloads. Step 28 commit `78dec7c` is the last verified Vercel deployment. [Local integration](docs/STEP_29_LLM_INTEGRATION.md) · [Validation and acceptance](docs/PETITION_VALIDATION_REPORT.md)

**Step 28 baseline** · 232 Node tests passed. Chromium, Chrome and Edge passed 19 regression scenarios each. Thirty directly downloaded PDFs across Chromium and WebKit parsed and rendered. Genuine phone speech, native file opening and fluent Tamil acceptance remain open. [Acceptance report](docs/real-world-acceptance.md)

**Publication status** · Released on Vercel Hobby on 31 December 2026.

[Live app](https://civicvoice-ai.vercel.app/) · [Tamil and English demo](https://civicvoice-ai.vercel.app/demo/) · [GitHub](https://github.com/Dhass-t/civicvoice-ai) · [Passed CI run](https://github.com/Dhass-t/civicvoice-ai/actions/runs/52953861075)

All 11 automated production checks passed. The Tamil voice journey used simulated transcripts. Live microphone, playback and mobile printing still need device testing. [Production evidence](codex-evidence/07-deploy/publication.md)

Use the [physical-device checklist](docs/pilot-acceptance.md) for field acceptance.

- **Current stage** · Public release · App `5765f91` verified. [Final report](codex-evidence/05-test/final.md) · [Submission](SUBMISSION.md) · [Release guide](docs/deployment.md)

Steps 22–27 added local example-based complaint suggestions, bilingual demo corrections, WebKit keyboard support, approved UTF-8 downloads, clean checkout checks and a runnable ZIP. 65 Node tests, 19 scenarios per Chromium-family browser, four focused checks each on Firefox and WebKit. Original classification 98/100, second synthetic set 20/24. Live Tamil, participant validation and Tamil PDF text extraction remain open.

## Earlier milestones

Candidate `e681402` adds guided Tamil entry, commands, exclusive microphone and playback controls, and `/voice/` diagnostics. Local checks passed 62 Node tests and 19 bundled Chromium scenarios using simulated speech. The gate retained 98/100 synthetic labels and 89/89 scripted handoffs. No Tamil voice was listed in either headless desktop probe. [Android HTTPS tests](docs/real-device-testing.md) and the [physical worksheet](docs/tamil-voice-test-cases.md) are PENDING. No external deployment.

Earlier [correctness candidate](codex-evidence/06-review/correctness.md) `3d55e16` passed 56 Node tests and 17 Chromium scenarios, including mocked Tamil speech through petition approval. The reused gate matched 98/100 labels. Hosted CI and deployment followed in the publication milestone.

The production App Router application supports Tamil and English intake, confirmation and editable A4 petitions. The [complaint engine](codex-evidence/04-build/complaint-intelligence.md) guides corrections and suggests verified channels for the Greater Chennai pilot. Complaint approval now requires a usable location. Handoffs require evidence of a supported jurisdiction. Approved petitions show verified portal guidance, an email draft where available, and print instructions. Residents can explicitly save the petition on-device, record a submission they made, enter an acknowledgement number, track progress, set in-app follow-up reminders, and delete local records. A separate demonstration uses fictional data. Real-world classification, asset ownership, speech accuracy and assistive technology checks remain pending. [Submission and history evidence](codex-evidence/04-build/submission-history.md), [Petition evidence](codex-evidence/04-build/petition-generation.md), [Browser speech](codex-evidence/04-build/browser-speech.md)

Government reply assistance checks pasted Tamil or English text and UTF-8 text files locally for labelled reference numbers, dates, possible deadlines and document requests. It shows the supporting wording, offers read-back with an on-device voice and creates an editable follow-up from selected findings. Reply checks and drafts stay in memory. Coverage of official wording, Tamil voice availability and document formats remains limited. Candidate `3d55e16` includes the reply feature and identifies explicit rejection wording, appeal instructions and requested actions without computing deadlines.
- **Discovery date** · 2026-12-29
- **Workshop date and deadline** · Pending owner confirmation
- **Lifecycle labels** · Understand, Plan, Design, Build, Test, Review, Deploy, Automate. The labels are provisional until the workshop names are supplied.

The earlier QA milestone exercised the production export and a separate 100-complaint synthetic evaluation. After fixes, 97 of 100 classification labels matched, 20 of 20 missing locations were detected and all 89 eligible scripted handoffs matched. Review with participants, live Tamil speech, assistive technology and physical printing remain pending. [Test report](docs/test-report.md), [Complaint intelligence evaluation](docs/ai-evaluation.md)

The desk-research milestone is complete. The [research](docs/problem-research.md) and [competitor review](docs/competitor-analysis.md) document public workflows and their evidence limits. The [persona hypotheses](docs/user-personas.md), [10 interview questions](docs/user-interview-questions.md), and [success metrics](docs/success-metrics.md) are ready for field validation. Citizen interviews, hands-on comparisons and measurement are pending.

## Proposed pilot

Greater Chennai Corporation limits. The owner has expanded the MVP to drinking water, streetlights, road maintenance, garbage collection and drainage. Target a spoken Tamil or English intake and fact review, Tamil and English printable petitions, an official-channel handoff, and a citizen-maintained follow-up record. Mixed text examples are covered. Validate mixed speech separately. Track the remaining categories and advanced features as described in the [MVP scope](docs/problem-research.md#one-month-mvp-proposal).

## Outstanding decisions

- Confirm the workshop calendar, official lifecycle labels if available, and any changes to the Greater Chennai pilot.
- Validate demand against phone-based and app-based alternatives through citizen interviews. Recheck the channel directory before 2027-03-29. Verify asset ownership, handoff requirements and accepted paper formats.
- Verify audible Tamil read-back on target devices and have a fluent Tamil reader check the browser PDF and a physical print. Use the approved UTF-8 download for exact Tamil text.
- Capture the session's displayed model and reasoning setting in the [model ledger](codex-evidence/model-usage.md).

## Historical release notes

The rubric audit and judge materials are available in the [Codex Evidence Pack](CODEX_EVIDENCE_PACK.md), [submission brief](SUBMISSION.md) and [demo script](DEMO_SCRIPT.md).

The local automation milestone adds a GitHub classification regression gate and reproducible browser checks. Hosted verification is recorded above. [CI runbook](docs/ci.md) · [Automation evidence](codex-evidence/08-automate/record.md)

The Vercel configuration, GitHub checks and standalone bilingual judge route are prepared. The judge route is `/demo/` and uses a fictional complaint and simulated receipt. [Deployment runbook](docs/deployment.md) · [Production readiness evidence](codex-evidence/07-deploy/record.md)

The [engineering review](docs/engineering-review.md) documents stale handoff prevention, retention cleanup, bilingual storage notices and additional intake checks. [Review evidence](codex-evidence/06-review/record.md) records the local regression runs. Public release still needs device, language, hosting and directory checks.

Validate the proposed screen flows with consenting participants. Start by learning when residents or helpers choose 1913, 1100, Namma Chennai or a paper route and whether a retained petition would help. Confirm accepted paper formats and references with the receiving office. Use the accessibility criteria when implementing and testing the core flow.

## Citizen experience design

The [design system](docs/design-system.md), [twelve screen flows](docs/user-flows.md) and [accessibility criteria](docs/accessibility.md) specify an interface for the voice-to-petition journey with a text path. The reply screen implements text-only assistance. Fluent Tamil copy review and end-to-end accessibility checks remain pending.

## Architecture milestone

Proposed static Next.js architecture, optional IndexedDB, browser speech with consent and capability checks, deterministic templates and verified JSON routing are documented in [architecture](docs/architecture.md). Local Whisper is experimental. Tamil speech, PDF export and all five category routes require feasibility verification. See [requirements](docs/requirements.md), [data model](docs/data-model.md), [cost analysis](docs/cost-analysis.md), [risks](docs/technical-risks.md) and [roadmap](docs/development-roadmap.md).

The [feasibility report](docs/feasibility-report.md) records the standalone prototype and desktop checks. Chrome and Edge differed in Tamil voice availability. Both embedded Tamil fonts in a sample PDF, with logical text extraction still a concern. Microphone accuracy, audible playback, phone checks, physical printing and Whisper inference are pending.
