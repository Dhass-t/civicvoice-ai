> Step 29 cloud update. Production uses Next.js and Gemini. Earlier static hosting and loopback instructions apply to previous releases or development. [Current deployment guide](docs/VERCEL_AI_DEPLOYMENT.md)

# CivicVoice AI · Codex Evidence Pack

**Step 31** · [Petition Assistant investigation, recording-to-PDF checks and limitations](codex-evidence/05-test/step31.md). The English test uses an offline provider fixture. Tamil and Tanglish test the local fallback. Live cloud probes are documented separately in that report.

**Greater Chennai civic petition assistant · [Voice candidate `e681402`](codex-evidence/05-test/voice-validation.md) · [Correctness and reply assistance](codex-evidence/06-review/correctness.md)**

Start with the [submission brief](SUBMISSION.md), [demo script](DEMO_SCRIPT.md) and [evidence index](codex-evidence/evidence-index.md). Older [judge results](codex-evidence/judge-review.md) describe earlier commits. The current branch includes the government reply feature, voice diagnostics and the local classifier.

[Live app](https://civicvoice-ai.vercel.app/) · [Tamil and English demo](https://civicvoice-ai.vercel.app/demo/) · [GitHub](https://github.com/Dhass-t/civicvoice-ai) · [Passed CI run](https://github.com/Dhass-t/civicvoice-ai/actions/runs/52953861075)

All 11 automated production checks passed. The Tamil voice journey used simulated transcripts. Live microphone, playback and mobile printing still need device testing. [Production evidence](codex-evidence/07-deploy/publication.md)

**Updated estimate · 80/100** · [Score breakdown](codex-evidence/07-deploy/publication.md#updated-judging-estimate)

## Latest changes

Step 28 is a local candidate. See the [baseline, repairs and acceptance limits](docs/real-world-acceptance.md), [government research](docs/government-petition-research.md), [speech audit](docs/speech-recognition-audit.md), [authority coverage](docs/authority-resolution.md), [writing standard](docs/petition-writing-standard.md) and [PDF verification](docs/pdf-reliability.md).

The [publication record](codex-evidence/07-deploy/publication.md) tracks GitHub, hosted CI and Vercel verification. The [model and reasoning ledger](codex-evidence/model-usage.md) now includes settings recovered from local turn metadata.

**Release `5765f91`** · [Final checks and score rationale](codex-evidence/05-test/final.md) · [Reproduction and packaging](codex-evidence/07-deploy/release.md) · [CI](docs/ci.md). The hosted demo simulates submission.

The owner asked for multilingual improvements with a fresh comparison, browser QA and release preparation at ₹0 additional cost. Git snapshots and the [evaluation runner](evaluation/holdout.mjs) separate baseline labels from rule and model results. [Comparison and failures](docs/ai-evaluation.md) · [Planning provenance](codex-evidence/02-plan/record.md)

| Change | Evidence |
| --- | --- |
| `778524a`, `4e18303`, `64530e9`, `5765f91` | Lifecycle reconciliation, clean install, font license, multilingual gates, runnable ZIP, WebKit keyboard fix and approval-gated UTF-8 download. |
| `3d55e16`, `e681402` | Location and jurisdiction guards, source-backed reply findings, Tamil commands and diagnostics. Speech input is simulated in CI. |
| `f5f502a`, `5aa419c`, `8228a2f` | Fixed challenge, hybrid model and separate test. Second-set labels improved from 15/24 to 20/24. The initial extraction error remains in the record. |
| `537f878` | Playwright screenshots exposed an orphaned period and tall phone header. Shortened heading, regrouped controls and linked a three-step bilingual correction demo. Checked 390 and 1250 pixel screenshots, 320 pixel navigation and axe. Lint, types, export, 65 Node tests and 19 Chromium scenarios passed, expanded accessibility test rerun separately. |

CivicVoice AI helps residents turn a Tamil or English account of a local problem into a reviewed, printable petition and find a verified official channel. The five pilot categories are drinking water, streetlights, road maintenance, garbage collection and drainage. The resident confirms the facts and controls handoff, local saving and follow-up. The project owner is the sole hackathon participant.

## Rubric audit

| Criterion | Weight | Assessment and strongest evidence | Missing evidence |
| --- | ---: | --- | --- |
| Lifecycle Coverage and Depth | 30 | All eight stages have artifacts. Build, test and review have implementations, failure records and retests. Planning is evidenced by the contemporaneous roadmap and architecture milestone. | The workshop stage labels are provisional. Planning has no standalone historical log. Citizen validation remains open. |
| Codex Capability Use and Fit | 25 | Public-source research supported design and routing. Workspace edits, Git, shell verification and browser automation produced and checked the implementation. The concrete outputs and prompts are traceable below. | Historical tool transcripts are incomplete. Several stages have safe prompt summaries with links to the underlying records. |
| Model and Reasoning-Effort Discipline | 20 | Session-reported model names are separated from effort recommendations and from app inference. Higher effort was recommended for privacy, multilingual rules and architecture, with targeted or browser checks. | Six requests have recovered effort settings. Earlier gaps and unverified usage totals remain. Several development stages lack a confirmed model name. |
| Working Result and Engineering Craft | 15 | The committed static app, bilingual judge walkthrough, 100-case regression gate, browser results and review fixes can be reproduced locally. | The browser tests use synthetic data and desktop emulation. Live speech and Tamil PDF text extraction remain open. |
| Problem Worth Solving and Originality | 10 | Desk research identified local intake friction and existing multilingual services. The project combines resident-checked facts, a reusable Tamil petition and a sourced municipal handoff. | Demand, relative usability and acceptance of printed petitions need resident interviews and receiving-office checks. |

These are the rubric weights recorded in the repository. A separate official score sheet is unavailable here.

## Problem and alternatives

A resident may know what happened while being unsure how to describe the location in a form, which service owns the asset, or what to keep for follow-up. The GCC form includes OTP and structured location and category fields. The project tests whether preparing one reviewed petition reduces this friction across official channels. The problem research is desk-based. Personas and success metrics remain hypotheses. [Research](docs/problem-research.md) · [Success metrics](docs/success-metrics.md)

| Alternative | Documented overlap and project response |
| --- | --- |
| GCC grievance portal and Namma Chennai | Official municipal intake and tracking. CivicVoice helps prepare facts and a print copy for a separate handoff. |
| Tamil Nadu CM Helpline | Tamil and English support, phone and web routes, and tracking. CivicVoice can guide residents toward the verified fallback. |
| CPGRAMS and Samadhan Didi | Government filing and multilingual voice or text intake demonstrate established precedent. CivicVoice focuses on Greater Chennai service ownership and a reviewed printable petition. |
| Nyaykar and Mobile Vaani | Vendor-described Tamil letter generation and community-assisted phone follow-up illustrate overlap with individual features. |

The historical comparison covers additional services and distinguishes operator claims from tested behaviour. [Competitor analysis and sources](docs/competitor-analysis.md)

## Eight lifecycle stages

| Stage | Artifact, decision and checkpoint | Commit |
| --- | --- | --- |
| Understand | Compared public workflows, drafted personas, an interview guide and measures. Interviews remain pending. [Discovery record](codex-evidence/01-understand/record.md) | `886f500`, `354bacc` |
| Plan | Scoped five categories, sequenced dependencies and set a no-paid-inference baseline. This is a retrospective mapping to dated artifacts. [Roadmap](docs/development-roadmap.md) · [Requirements](docs/requirements.md) | `a0b0e8a` |
| Design | Specified voice and text flows, review and privacy boundaries. Used browser feasibility probes and designed printable Tamil output and accessible controls. [Architecture record](codex-evidence/03-design/record.md) · [Citizen experience](codex-evidence/03-design/citizen-experience.md) | `a0b0e8a`, `2eb9e60`, `aa8c8a4` |
| Build | Implemented browser speech, intake, rule-based routing, bilingual A4 petitions and on-device history. [Build records](codex-evidence/evidence-index.md) | `b5a5c9d`, `53ab8ea`, `3f0d2ac`, `b5e3fd9` |
| Test | Compared baseline and repaired behaviour on 100 synthetic complaints. Ran Node, Playwright, axe and PDF checks. [QA record](codex-evidence/05-test/record.md) | `534eaca`, `27592bf` |
| Review | Reproduced and corrected stale handoffs after editing and an expiry bug in older stored records. [Review](docs/engineering-review.md) | `d36ebeb`, `3f1cf7a` |
| Deploy | Built an isolated production export, tested Chrome and Edge, and prepared Vercel configuration and `/demo/`. The static release is live on Vercel Hobby. [Readiness](codex-evidence/07-deploy/record.md) | `5355502`, `107f326` |
| Automate | Configured GitHub checks and report retention. Pinned the browser fixture date and verified the classification gate rejects a regression. Hosted execution passed. [Automation](codex-evidence/08-automate/record.md) | `2363822` |

## Codex capabilities and owner prompts

- **Research and synthesis.** Web searches and official-source reads supported discovery, competitor comparisons and architecture choices. The Stage 1 request was to research alternatives, propose a one-month scope and commit the verified discovery artifacts. [Discovery record](codex-evidence/01-understand/record.md)
- **Workspace implementation.** Repository reads, structured edits and local Git checks produced the app, fixtures and review fixes. The architecture request specified five categories at zero additional application API cost. Deterministic state and provider boundaries made speech mockable and routing reproducible. [Architecture evidence](codex-evidence/03-design/record.md) · [Browser speech evidence](codex-evidence/04-build/browser-speech.md)
- **Verification and debugging.** The owner requested independent QA using 100 separate synthetic complaints and genuine before-and-after results. Codex ran shell checks, Playwright, axe, A4 PDF inspection and a read-only source/export scan. [QA evidence](codex-evidence/05-test/record.md) · [Deployment verification](codex-evidence/07-deploy/record.md)
- **Release preparation.** The owner requested an anonymous judge demo, Vercel preparation without publication, and repeatable GitHub tests without paid inference. Codex built the local release snapshot, added the synthetic regression gate and recorded the hosted evidence gap. [Deployment runbook](docs/deployment.md) · [CI runbook](docs/ci.md)

### Actual model use and effort rationale

The session environment reported `gpt-6-astra` for architecture and `gpt-6.2-sol` for feasibility, citizen experience design, interface build and browser speech. It reported `gpt-6.3-astra` for engineering review and `gpt-6.2-sol` for deployment preparation, CI and the historical audit. Other milestones are marked unverified in the ledger. Subsequent recovery confirmed six request settings. Usage totals remain unavailable.

High effort was recommended for architecture and engineering review because those tasks combined privacy, platform and multilingual decisions. Medium was recommended for browser implementation, CI and the historical audit, where focused checks and source cross-checks could verify outcomes. These are recommendations. The app combines a local example-based classifier with deterministic complaint rules and optional browser speech with provider-dependent behaviour. The experimental Whisper worker is outside the production export. [Model ledger](codex-evidence/model-usage.md) · [Feasibility](docs/feasibility-report.md)

## Architecture and cost efficiency

- A strict-TypeScript Next.js static export serves the app and judge walkthrough. Deterministic extraction and routing use a dated official-channel directory and require resident review. [Architecture](docs/architecture.md) · [Directory](src/lib/directory.json)
- Optional IndexedDB stores approved or draft records in the browser profile. The app supports deletion and checks the 90-day expiry when history opens. Users report their own handoffs and record acknowledgements they receive. [Data model](docs/data-model.md) · [Engineering review](docs/engineering-review.md)
- Browser printing and bundled Noto Sans Tamil produced A4 documents without a server PDF service. The release has no app API key, hosted database or model download. The earlier deployment snapshot was 874,587 bytes across 31 files. Hosting eligibility and quotas, device data and printing affect real costs. Codex development cost was unrecorded. [Cost options](docs/cost-analysis.md) · [Export scan](codex-evidence/07-deploy/export-scan.json)

## Historical QA through the first CI milestone

| Check | Recorded result and interpretation |
| --- | --- |
| Text classification on 100 synthetic cases | 88 to 97 exact labels. The final breakdown was 36/39 English, 31/31 Tamil and 30/30 mixed or romanized. The same corpus was used after repairs. |
| Handoff and missing information | Correct eligible handoffs increased from 87/89 to 89/89 after scripted fact review. Missing locations detected increased from 14/20 to 20/20. This measures app behaviour on fixtures. |
| Remaining classifier errors | Two vague complaints were labelled unsupported and still prompted for category. A vending-machine phrase in an unsupported bus refund complaint was classified as water before review. |
| Release and CI checks | The isolated release passed build, lint, typecheck, 38 Node tests and 13 browser scenarios each in Chrome and Edge. The updated CI harness passed 13/13 in bundled Chromium against the release snapshot. The working tree with local reply changes passed 46 Node tests and 14 browser scenarios in the automation milestone. |

The first comparable QA browser run passed 7/10. Fixes blocked temporal phrases from filling addresses, withheld department suggestions when ownership conflicted and linked required-field errors to their inputs. The rerun passed 10/10. The engineering review then reproduced two further browser defects and passed 12/12 after fixes. [QA report](docs/test-report.md) · [Evaluation methodology and raw results](docs/ai-evaluation.md) · [Engineering review](docs/engineering-review.md)

Automated coverage included selected WCAG rules, keyboard and focus checks, Tamil language markup and narrow viewports. A4 checks showed embedded Tamil fonts and successful rendering. Sampled Tamil logical text failed exact extraction. Real screen-reader use, fluent Tamil review and physical printing remain unverified. [Accessibility criteria](docs/accessibility.md) · [PDF evidence](codex-evidence/05-test/pdf-after.json)

## Release status and missing evidence

The local judge route is `/demo/`. It uses fictional details, tab memory and a simulated receipt. Public HTTPS and hosted CI passed. Government filing and citizen interviews remain outside the verified results. Live Tamil and mixed speech, real phones, office acceptance, directory freshness and an independently labelled evaluation set remain open. Reply assistance is in Git from `3d55e16`. [Submission brief](SUBMISSION.md) · [Demo script](DEMO_SCRIPT.md) · [Deployment evidence](codex-evidence/07-deploy/record.md)

## Step 29 local integration

[Implementation and reproduction](docs/STEP_29_LLM_INTEGRATION.md) · [Architecture and sources](docs/AI_ARCHITECTURE.md) · [Validation, failures and repairs](docs/PETITION_VALIDATION_REPORT.md) · [Voice acceptance](docs/VOICE_TEST_RESULTS.md)
## Cloud correction evidence for bf1ebad

350 Node tests passed. The Next production build emitted the dynamic petition API, lint and type checking passed, and a local production server rejected absent consent and cross-origin input. Missing credentials selected deterministic mode. Chromium at 390 pixels downloaded five synthetic petitions and pypdf extracted English and Tamil sample text. Google SDK transport, quota errors and shared rate limiting used test doubles. Hosted HTTPS, live keys, distributed counters and physical microphone testing await acceptance. The earlier Qwen test is development evidence only.
