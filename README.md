> Step 29 cloud update. Production uses Next.js and Gemini. Earlier static hosting and loopback instructions apply to previous releases or development. [Current deployment guide](docs/VERCEL_AI_DEPLOYMENT.md)

# CivicVoice AI · மக்கள் குரல்

CivicVoice AI helps Greater Chennai residents prepare a civic petition in Tamil or English. Describe the issue, confirm the facts, and print or save an editable A4 petition. The app suggests a verified channel for drinking water, streetlights, roads, garbage collection or drainage when the available details support one.

Built for the GeeksforGeeks × OpenAI Build with Codex 1-Month Build Challenge. CivicVoice AI is an independent citizen assistance project.

[Live app](https://civicvoice-ai.vercel.app/) · [Tamil and English demo](https://civicvoice-ai.vercel.app/demo/) · [GitHub](https://github.com/Dhass-t/civicvoice-ai) · [Passed CI run](https://github.com/Dhass-t/civicvoice-ai/actions/runs/52953861075)

All 11 automated production checks passed. The Tamil voice journey used simulated transcripts. Live microphone, playback and mobile printing still need device testing. [Production evidence](codex-evidence/07-deploy/publication.md)

## Run locally

Use Node.js 22.

```sh
npm ci
npm run dev
```

Open [the app](http://localhost:3000/) or [the guided demo](http://localhost:3000/demo/). The demo uses a fictional streetlight complaint, a marked sample petition and a simulated receipt. It requires no registration, microphone or API key.

In the citizen flow, you can speak when recognition is available or type the details. Check extracted facts before preparing a petition. To export a digital copy, select **Print or save as PDF**, choose A4, turn off browser headers and footers, and select **Save as PDF**. Portal use and sending email happen through the external service. Optional browser history lets you record your own handoff or an acknowledgement you received, set a follow-up date, and delete the saved record.

Browser speech support varies by language and device, and recognition may use the browser vendor's service. Saved complaints can be read by others using the same browser profile. The judge walkthrough uses only tab memory.

## Verify the release

The [public GitHub repository](https://github.com/Dhass-t/civicvoice-ai) is the configured publication destination. Follow the [publication record](codex-evidence/07-deploy/publication.md) for live-site and hosted CI status.

For a local judge package, build once and run `python scripts/package_release.py`. Extract the ZIP, run `python serve.py` and open the printed address. [Packaging and publication steps](docs/deployment.md)

After approval, **Download text (.txt)** preserves searchable UTF-8 Tamil and English. Text copied from a printed PDF may be incomplete. Downloaded files remain outside browser history deletion.

```sh
npm run lint
npm test
npm run build
npm run typecheck
python -m pip install -r tests/requirements-browser.txt
npm run test:e2e
```

The browser suite defaults to installed Chrome. See the CI runbook for bundled Chromium, fixed test dates and the synthetic classification gate. The static export is in `out/`. The static release runs on Vercel Hobby. GitHub Actions checks pushes to main.

- [Submission brief](SUBMISSION.md) and [judge demo script](DEMO_SCRIPT.md)
- [Codex Evidence Pack](CODEX_EVIDENCE_PACK.md), [model ledger](codex-evidence/model-usage.md) and [project state](PROJECT_STATE.md)
- [Architecture](docs/architecture.md), [problem research](docs/problem-research.md) and [competitor analysis](docs/competitor-analysis.md)
- [Test report](docs/test-report.md), [classification evaluation](docs/ai-evaluation.md) and [engineering review](docs/engineering-review.md)
- [Deployment runbook](docs/deployment.md) and [CI runbook](docs/ci.md)

## How the app makes suggestions

The browser applies multilingual rules first. A small [nearest-neighbour classifier](src/lib/intent.ts) compares uncertain wording with labelled examples. [Synthetic results](docs/ai-evaluation.md) include the separate rules baseline and misses. The resident confirms the facts. Templates prepare petitions, local rules flag wording in replies and the directory controls handoffs. No paid inference or mandatory cloud account is needed. The [Tamil font license](public/noto-tamil-license.txt) ships with the export.

## Voice testing

Open `/voice/` to check device support using fictional details. At home choose **▶ 🎙 தமிழில் பேசுங்கள்** for the Tamil guided path. The microphone takes answers and the speech bubble takes commands. Personal read-back requires a tap and a matching voice. The browser may send speech or text to a remote provider. [Android HTTPS setup](docs/real-device-testing.md) · [Test worksheet](docs/tamil-voice-test-cases.md) · [Results and limitations](codex-evidence/05-test/voice-validation.md)

## Government reply assistance

Open **Understand a reply** to paste Tamil or English text or open a UTF-8 `.txt` file. The app flags supported rejection wording, appeal instructions, document requests and possible deadlines. Relative deadlines stay as written. Check each possible finding against the quoted wording and select the details to include in a follow-up draft. Read-back uses an on-device voice when available. Reply text is cleared when you leave the screen. For PDF, Word or scanned material, paste the readable text.

## Local AI petition workflow

Open **Open petition assistant** from the home page to review multiple issues, confirm a sourced recipient and prepare a bilingual petition. The static export uses deterministic processing. The optional Next.js server supports Gemini, Ollama and an installed LM Studio model. [Local setup and test commands](docs/STEP_29_LLM_INTEGRATION.md)
