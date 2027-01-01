# Model and reasoning usage

## Codex development sessions

| Date | Stage and task | Recommended setting | Actual model | Actual effort | Rationale and verification |
| --- | --- | --- | --- | --- | --- |
| 2026-12-29 | 01 Understand · workspace inspection, research, and documentation | General-purpose Codex, medium | Unverified | Unverified | Cross-source comparison and scoping benefit from medium effort. Verify source claims and repository changes independently. |
| 2026-12-29 | 01 Understand · problem research milestone | General-purpose Codex, medium | Unverified | Unverified | Recheck official sources and compare similar workflows across services. Verify deliverables, interview-question count, internal links and Git diff. |

Historical names below are attributed to their original session records. Entries without an observed setting remain unverified. Usage counts and costs have not been recorded.

## Application AI

The release runs deterministic complaint rules, a small local nearest-neighbour classifier from Step 22 and optional browser-provided speech. Stage 1 involved no application API calls. The experimental Whisper worker is outside the production export.

## Architecture session · 2026-12-29

Recommended high reasoning on an architecture-capable Codex model for browser privacy, multilingual feasibility and cost tradeoffs. Actual model is gpt-6-astra, supplied by the session environment. Actual reasoning effort is unverified. Official documentation was consulted and design files checked. Application model execution and performance measurements remain pending.

## Feasibility session · 2026-12-29

Recommended medium reasoning for provider implementation and browser diagnostics. Actual model was gpt-6.2-sol as reported by the session environment. Actual reasoning effort is unverified. Verified provider behaviour with Node and ran diagnostics in headless Chrome and Edge. Whisper inference was deferred to avoid transferring model files during baseline checks.

## Citizen experience design · 2026-12-29

Recommended medium reasoning for cross-screen interaction design and accessibility criteria. The model reported by the session environment is gpt-6.2-sol. Actual reasoning effort is unverified. Checked the design against W3C guidance and calculated contrast for the proposed palette.
## Citizen interface build · 2026-12-29

Recommended medium reasoning for app setup, UI state and browser verification. The session reports gpt-6.2-sol. Actual reasoning effort remains unverified.
## Browser speech implementation · 2026-12-29

Recommended medium reasoning for provider lifecycle handling, privacy disclosure and mock verification. The session reports gpt-6.2-sol. Actual reasoning effort remains unverified.

## Complaint intelligence · 2026-12-29

Recommended a coding model with high reasoning effort for multilingual extraction and jurisdiction gates. Actual model and effort unverified. Checked official sources, synthetic labels, state transitions, build and headless mobile flow. No learned complaint model or paid inference used. See [results](04-build/complaint-intelligence.md).

## Petition generation · 2026-12-29

Recommended a Codex coding model at medium reasoning effort, with focused tests and bilingual browser print verification. Actual model and effort are unverified. No application model or paid inference was used. See [petition evidence](04-build/petition-generation.md).

## Submission assistance and history · 2026-12-29

Recommended a Codex coding model at high reasoning effort for verified handoffs, local storage and status rules. Actual model and effort are unverified. Verification uses official channel sources, transition tests and simulated browser checks. No application model or paid inference was used. See [submission and history evidence](04-build/submission-history.md).

## Reply assistance · 2026-12-29

Recommended a Codex coding model at high reasoning effort for Tamil and English extraction and careful handling of deadline wording. Actual model and effort are unverified. The app uses deterministic text rules and optional on-device speech. Verification uses synthetic replies and browser speech mocks. The feature was outside the initial release and joined candidate `3d55e16`.

## Later sessions · environment-reported models

| Milestone | Actual model reported by the session | Recommended effort and rationale | Actual effort |
| --- | --- | --- | --- |
| Engineering review | `gpt-6.3-astra` | High for privacy, routing correctness and release risks. Verify with browser reproductions and regression checks. | Unverified |
| Deployment preparation | `gpt-6.2-sol` | Medium for configuration and release testing. Verify clean install and local production build. | Unverified |
| GitHub automation | `gpt-6.2-sol` | Medium for deterministic fixtures and regression enforcement. Verify positive and negative gate outcomes. | Unverified |
| Evidence-pack audit | `gpt-6.2-sol` | Medium for evidence reconciliation across milestones. Verify links, commits, results and public-data hygiene. | Unverified |

These model names are session metadata. Owner-visible settings, token totals and spend were not independently recorded.

## Independent judge review · 2026-12-30

Recommended a coding model with high reasoning effort for evidence reconciliation and multilingual verification. Actual model selection and effort are unverified. [Candidate tests and limitations](judge-review.md) cover the static build, synthetic gate and mocked Tamil path. No paid application calls.

## Correctness milestone · 2026-12-30

Recommended a coding model at high reasoning effort for multilingual validation, jurisdiction and negation scope. Actual model and effort unverified. [Regression and integration checks](06-review/correctness.md) used local rules and synthetic fixtures. No paid calls.

## Step 21 · Voice acceptance · 2026-12-30

Recommended a coding model with medium reasoning effort. This milestone reuses existing adapters and state transitions, with targeted tests for speech lifecycle ordering, Tamil commands and explicit confirmation. Actual model selection and effort remain unverified. [Voice evidence](05-test/voice-validation.md) separates mock tests from physical acceptance. No paid calls.

## Steps 22–27 · 2026-12-30

Owner request summarized · improve local multilingual accuracy and product quality, reconcile evidence, prepare a reproducible release and verify it without publication. Recommended a coding model at high effort for multilingual ambiguity, privacy and release verification. No exact model selector, effort, token count or billing export was observed for this run. No model switch is claimed. No paid application API was used.

| Work | Verification approach | Actual development model | Actual effort |
| --- | --- | --- | --- |
| 22 · language | Compare original, rules alone and hybrid on separate synthetic cases. Check negation and false positives. [Results](../docs/ai-evaluation.md) | Unverified | Unverified |
| 23 · UI | Playwright screenshots, correction, navigation, narrow widths, axe and print checks at `537f878` | Unverified | Unverified |
| 24 · evidence | Map Git changes to lifecycle records and check document links | Unverified | Unverified |
| 25–27 · release | Checked clean install, export and CI gates at `4e18303` and `64530e9`. [Step 27](05-test/final.md) documents the WebKit focus probe, PDFium diagnostics and `5765f91` retests | Unverified | Unverified |

The application classifier runs against fixed synthetic examples on the device. It has no reasoning-effort parameter. Reply extraction, petition templates and authority selection remain deterministic. Browser speech may involve vendor services.

## Step 28 · multilingual intake and local PDF export

Project turn metadata on 31 December 2026 records `gpt-6.2-astra` with high reasoning effort. High effort was recommended for contextual numbers, authority provenance, multilingual layout and diagnosis of reported failures. Local verification included negative routing tests, speech event fixtures, genuine file downloads and independent PDF parsing. Application inference remains local and separate from this development setting. No paid service was used.

## Recovered local turn metadata

Read the repository's local Codex session records for the model and effort fields in turn metadata associated with the matching owner requests. This table records configured settings near the start of each request. A session can switch settings during execution. Historical recommendations remain in the earlier entries. No raw transcript, session identifier, approval-review setting, private reasoning or usage total is included.

| Owner request | Recorded model | Recorded effort |
| --- | --- | --- |
| Independent judge review (30 Dec, 09:31 UTC) | `gpt-6.3-astra` | Medium |
| Comprehensive repository audit (30 Dec, 10:55 UTC) | `gpt-6.3-astra` | Medium |
| Focused correctness milestone (30 Dec, 11:05 UTC) | `gpt-6.3-astra` | Medium |
| Step 21 request with attached instructions (30 Dec, 11:19 UTC) | `gpt-6.3-astra` | Medium |
| Steps 22–27 request (30 Dec, 16:22 UTC) | `gpt-6.3-astra` | High |
| Publication request (30 Dec, 16:54 UTC) | `gpt-6.2-sol` | Medium |

Earlier, unattributed turn records showed additional models and efforts. Those settings remain unmapped to milestones. No usage or cost totals were recovered.
## Step 29

The agent runtime identified the coding model as `gpt-6.2-astra`. Its configured reasoning effort was unavailable. The application used a separate local Qwen3.5 4B model through LM Studio. In the direct synthetic provider run, extraction reported 168 total tokens, drafting 330 and independent review 852. The reviewer rejected the candidate. These are application token counts for one run only.
