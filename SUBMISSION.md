# CivicVoice AI · Hackathon submission

- **Project** · CivicVoice AI · மக்கள் குரல்
- **Scope** · Five civic services in Greater Chennai
- **Participant** · Solo project
- **Local release** · `5765f91` · [Verification](codex-evidence/05-test/final.md) · [Three-minute script](DEMO_SCRIPT.md)

[Live app](https://civicvoice-ai.vercel.app/) · [Tamil and English demo](https://civicvoice-ai.vercel.app/demo/) · [GitHub](https://github.com/Dhass-t/civicvoice-ai) · [Passed CI run](https://github.com/Dhass-t/civicvoice-ai/actions/runs/52953861075)

All 11 automated production checks passed. The Tamil voice journey used simulated transcripts. Live microphone, playback and mobile printing still need device testing. [Production evidence](codex-evidence/07-deploy/publication.md)

## What the project does

CivicVoice AI helps residents prepare a complaint in Tamil or English. They can use speech where their browser supports it, correct the details, review an editable petition and print or save it as an A4 PDF. The app suggests an official channel from its dated directory. Residents can keep a local record, mark a handoff they made, enter an acknowledgement they received, and prepare a follow-up.

Existing services already provide official intake, multilingual support and tracking. CivicVoice tests whether a reusable, citizen-reviewed petition helps residents prepare for those channels, especially when they need to correct a detail or print a copy. Demand and office acceptance remain to be tested. [Problem and alternatives](docs/problem-research.md) · [Competitor analysis](docs/competitor-analysis.md)

## Try the demonstration

For the packaged site, unzip **CivicVoice-5765f91.zip**, run `python serve.py` with Python 3.13 and open the displayed address. Choose Tamil, change the playground to the school gate, confirm and preview the watermarked petition. Simulate the receipt, then restart. This path needs no account, network service, personal details, microphone or API key.

Run `npm ci` and `npm run dev` with Node.js 22. Open `http://localhost:3000/` for the [Tamil speech and tap walkthrough](DEMO_SCRIPT.md) on a compatible browser. For a separate microphone-free simulation open `http://localhost:3000/demo/`. Switch languages, review the fictional streetlight report, preview the petition and record the simulated submission. The receipt `DEMO-LIGHT-001` has no official standing. The guided demo is available on the public site. [Deployment runbook](docs/deployment.md)

## Evidence for judging

The [publication record](codex-evidence/07-deploy/publication.md) tracks the GitHub release, hosted checks and public HTTPS verification. The [device checklist and citizen questionnaire](docs/pilot-acceptance.md) are ready for field testing.

- **Lifecycle and Codex** · Eight stages are mapped to dated artifacts and commits. The pack distinguishes confirmed model names, recommended effort and settings that remain unverified. [Codex Evidence Pack](CODEX_EVIDENCE_PACK.md)
- **Working result** · The candidate passed 65 Node tests and the Chromium browser suite, including mock Tamil recognition. Hybrid classification matched 98/100 reused synthetic labels. Scripted review reached 89/89 eligible handoffs. On the separate 24-case set the old version and new rules alone each matched 15. Adding the local classifier raised this to 20. [Evaluation](docs/ai-evaluation.md) · [Release results](codex-evidence/07-deploy/release.md)
- **Limits** · Live Tamil speech, physical print, assistive technology and real resident outcomes require validation. Production browser checks used synthetic fixtures. [Engineering review](docs/engineering-review.md) · [CI evidence](codex-evidence/08-automate/record.md)

## Questions judges may ask

- **Where is machine learning used?** A local classifier matches character sequences against 52 examples when complaint rules abstain. Browser providers handle speech. Petition wording, reply flags and routing use deterministic code.
- **What happens when it is wrong?** The resident can correct the category and location. Approval requires review. A supported city alone cannot establish ownership of a particular asset. Reply findings retain their source wording.
- **Has a government office accepted a complaint?** No government submission was attempted. A handoff opens a channel for the resident. Local tracking is self-reported.
- **What is distinctive?** The same corrected Tamil facts support a printable petition, searchable copy and a local follow-up. Similar services already support multilingual intake. A comparative resident study is still needed.

## Before sharing

- [x] Prepare a synthetic, resettable demo, release ZIP, evidence index and script.
- [x] Verify the local build, classification gates, browser journey and export.
- [ ] Validate Tamil speech, screen-reader use, print and user comprehension with real devices and participants.
- [x] Publish the Git history and confirm hosted checks.
- [x] Verify anonymous HTTPS access, headers and demo.
- [ ] Recheck channel freshness and office acceptance before real filings.
