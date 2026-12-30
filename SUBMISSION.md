# CivicVoice AI · Hackathon submission

- **Project** · CivicVoice AI · மக்கள் குரல்
- **Scope** · Five civic services in Greater Chennai
- **Participant** · Solo project
- **Locally verified candidate** · `3d55e16` · [Correctness checks](codex-evidence/06-review/correctness.md)

## What the project does

CivicVoice AI helps residents prepare a complaint in Tamil or English. They can use speech where their browser supports it, correct the details, review an editable petition and print or save it as an A4 PDF. The app suggests an official channel from its dated directory. Residents can keep a local record, mark a handoff they made, enter an acknowledgement they received, and prepare a follow-up.

Existing services already provide official intake, multilingual support and tracking. CivicVoice tests whether a reusable, citizen-reviewed petition helps residents prepare for those channels, especially when they need to correct a detail or print a copy. Demand and office acceptance remain to be tested. [Problem and alternatives](docs/problem-research.md) · [Competitor analysis](docs/competitor-analysis.md)

## Try the demonstration

Run `npm ci` and `npm run dev` with Node.js 22. Open `http://localhost:3000/` for the [Tamil speech and tap walkthrough](DEMO_SCRIPT.md) on a compatible browser. For a separate microphone-free simulation open `http://localhost:3000/demo/`. Switch languages, review the fictional streetlight report, preview the petition and record the simulated submission. The receipt `DEMO-LIGHT-001` has no official standing. The public URL awaits deployment authorization. [Deployment runbook](docs/deployment.md)

## Evidence for judging

- **Lifecycle and Codex** · Eight stages are mapped to dated artifacts and commits. The pack distinguishes confirmed model names, recommended effort and settings that remain unverified. [Codex Evidence Pack](CODEX_EVIDENCE_PACK.md)
- **Working result** · The candidate passed 56 Node tests and 17 Chromium scenarios including mock Tamil recognition. Rules matched 98/100 reused synthetic labels and 89/89 eligible routes after scripted corrections. [Candidate results](codex-evidence/06-review/correctness.md) · Earlier release evidence follows. [Evaluation](docs/ai-evaluation.md) · [Release results](codex-evidence/07-deploy/record.md)
- **Limits** · Live Tamil speech, physical print, assistive technology and real resident outcomes require validation. Public hosting and GitHub-hosted CI results remain pending. [Engineering review](docs/engineering-review.md) · [CI evidence](codex-evidence/08-automate/record.md)
