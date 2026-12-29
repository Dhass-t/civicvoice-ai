# Project state

- **Current stage** · 04 Build (citizen complaint intake and confirmation)

The production App Router application supports Tamil and English navigation, complaint capture, editing, and confirmation. Matching browser voices can read instructions and complaint text aloud, including corrected text on replay. Drafts stay in memory for the current tab. The [complaint engine](codex-evidence/04-build/complaint-intelligence.md) guides corrections and suggests verified phone channels after confirmation for the Greater Chennai pilot. Rules matched 41 of 42 synthetic labels. Real-world classification, asset ownership and petition generation remain pending. Real speech accuracy and assistive technology checks remain pending. [Implementation evidence](codex-evidence/04-build/citizen-interface.md), [Browser speech evidence](codex-evidence/04-build/browser-speech.md)
- **Discovery date** · 2026-12-29
- **Workshop date and deadline** · Pending owner confirmation
- **Lifecycle labels** · Understand, Plan, Design, Build, Test, Review, Deploy, Automate. The labels are provisional until the workshop names are supplied.

The desk-research milestone is complete. The [research](docs/problem-research.md) and [competitor review](docs/competitor-analysis.md) document public workflows and their evidence limits. The [persona hypotheses](docs/user-personas.md), [10 interview questions](docs/user-interview-questions.md), and [success metrics](docs/success-metrics.md) are ready for field validation. Citizen interviews, hands-on comparisons and measurement are pending.

## Proposed pilot

Greater Chennai Corporation limits. The owner has expanded the MVP to drinking water, streetlights, road maintenance, garbage collection and drainage. Target a spoken Tamil or English intake and fact review, Tamil and English printable petitions, an official-channel handoff, and a citizen-maintained follow-up record. Mixed text examples are covered. Validate mixed speech separately. Track the remaining categories and advanced features as described in the [MVP scope](docs/problem-research.md#one-month-mvp-proposal).

## Outstanding decisions

- Confirm the workshop calendar, official lifecycle labels if available, and the preferred pilot jurisdiction.
- Validate demand against phone-based and app-based alternatives through citizen interviews. Recheck the phone directory before 2027-03-29. Verify asset ownership, handoff requirements and paper formats.
- Verify Tamil speech review and correction on target devices and check Tamil PDF shaping and printing early in Stage 2. Select dependency versions after checking current compatibility.
- Capture the session's displayed model and reasoning setting in the [model ledger](codex-evidence/model-usage.md).

## Next milestone

Validate the proposed screen flows with consenting participants. Start by learning when residents or helpers choose 1913, 1100, Namma Chennai or a paper route and whether a retained petition would help. Confirm accepted paper formats and references with the receiving office. Use the accessibility criteria when implementing and testing the core flow.

## Citizen experience design

The [design system](docs/design-system.md), [twelve screen flows](docs/user-flows.md) and [accessibility criteria](docs/accessibility.md) specify an interface for the voice-to-petition journey with a text path. Government reply explanation is designed for a later release. Component implementation, Tamil copy review and end-to-end accessibility checks remain pending.

## Architecture milestone

Proposed static Next.js architecture, optional IndexedDB, browser speech with consent and capability checks, deterministic templates and verified JSON routing are documented in [architecture](docs/architecture.md). Local Whisper is experimental. Tamil speech, PDF export and all five category routes require feasibility verification. See [requirements](docs/requirements.md), [data model](docs/data-model.md), [cost analysis](docs/cost-analysis.md), [risks](docs/technical-risks.md) and [roadmap](docs/development-roadmap.md).

The [feasibility report](docs/feasibility-report.md) records the standalone prototype and desktop checks. Chrome and Edge differed in Tamil voice availability. Both embedded Tamil fonts in a sample PDF, with logical text extraction still a concern. Microphone accuracy, audible playback, phone checks, physical printing and Whisper inference are pending.
