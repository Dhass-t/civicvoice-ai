# CivicVoice AI · மக்கள் குரல்

Speak your problem. Create your petition. Track your grievance.

CivicVoice AI is an independent citizen assistance project for Tamil Nadu, India. It aims to help residents describe local civic problems in Tamil or English, review a formal petition, and choose a verified way to submit it. The project is being built for the GeeksforGeeks × OpenAI Build with Codex 1-Month Build Challenge.

## Run the citizen interface

Run `npm ci` and `npm run dev`, then open `http://localhost:3000`. Enter and confirm complaint details in Tamil or English, then choose **Prepare petition**. Edit the preview, listen when a matching browser voice is available, and approve the reviewed text. **Print or save as PDF** opens the browser print dialog. Choose A4, turn off browser headers and footers, and select **Save as PDF** for a digital copy. Drafts stay in the current tab.

Use `npm run lint`, `npm run typecheck`, and `npm test` for local checks. `npm run build` writes the static production site to `out/`. With Python, Playwright, pypdf and Chrome installed, run `npm run test:e2e` against that build. Set `CIVICVOICE_BROWSER=msedge` to use Edge. The test saves synthetic PDFs under the ignored `test-results/` folder.

## Stage 1 · Understand

The proposed pilot covers Greater Chennai Corporation limits and begins with streetlight outages and garbage collection. The core experience aims to let a resident speak, answer one question at a time, listen to and correct the draft, and download a printable petition without typing. The pilot would guide the citizen to an official channel and keep any follow-up status attributable to the citizen or an acknowledgement.

- [Problem research and MVP scope](docs/problem-research.md)
- [Competitor analysis](docs/competitor-analysis.md)
- [Proposed user personas](docs/user-personas.md)
- [Citizen interview questions](docs/user-interview-questions.md)
- [Proposed success metrics](docs/success-metrics.md)
- [Project state](PROJECT_STATE.md)
- [Codex Evidence Pack](codex-evidence/README.md)
