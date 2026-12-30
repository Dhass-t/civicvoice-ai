# CivicVoice AI · Three-minute judge walkthrough

## Setup

Use the audited committed release with Node.js 22. Run `npm ci` and `npm run dev`. Open `http://localhost:3000/demo/` in a fresh browser session. After an authorized and verified release, the same `/demo/` route can be opened on the production domain. The walkthrough uses a fixed fictional complaint and needs no sign-in, microphone or personal details. [Run instructions](README.md)

| Time | On screen | Suggested narration |
| --- | --- | --- |
| 0:00–0:30 | Open the guided demonstration in English. | “A resident may know what happened but still need help preparing a clear petition and finding who handles the issue. CivicVoice supports Tamil and English across five Greater Chennai services.” |
| 0:30–1:05 | Switch to Tamil, then review the fictional streetlight outage at Model Lane playground. Switch back to English if helpful for the audience. | “The same issue is available in Tamil. Here the resident checks the location and requested repair before confirming. The main app accepts speech on supported browsers and provides a text path.” |
| 1:05–1:40 | Confirm the sample details. Show the approved petition and the demonstration watermark. Optionally open **Print or save as PDF**, then close the print dialog. | “The app turns reviewed facts into a reusable petition. The print version uses bundled Tamil fonts and can be saved from the browser.” |
| 1:40–2:10 | Select **Record simulated submission**. Show `DEMO-LIGHT-001`, then reload to show the sample resets. | “This is a simulated receipt. In the citizen flow, people hand off through an official channel themselves and may keep a record on this device.” |
| 2:10–3:00 | Show the evaluation and evidence pack. | “The rules matched 97 of 100 synthetic labels. With scripted fact confirmation, all 89 eligible handoffs matched. Local testing verified those results. Resident outcomes, live speech and public hosting still need validation.” |

If print preview takes too long, continue from the on-screen petition. For evidence of Tamil font embedding, use the PDF diagnostics. [Evaluation](docs/ai-evaluation.md) · [PDF diagnostics](codex-evidence/05-test/pdf-after.json) · [Evidence pack](CODEX_EVIDENCE_PACK.md)
