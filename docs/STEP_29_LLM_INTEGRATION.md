> Step 29 cloud update. Production uses Next.js and Gemini. Earlier static hosting and loopback instructions apply to previous releases or development. [Current deployment guide](VERCEL_AI_DEPLOYMENT.md)

# Run the petition assistant locally

Use Node 22. The general citizen journey, history, reply assistant and judge demo work in the Next.js deployment. Open **Open petition assistant** on the home screen for multi-issue drafting and review. Public deployment requires separate authorization.

From the repository root in PowerShell:

```powershell
npm ci
$env:LLM_ENABLED='true'
$env:CIVICVOICE_PROVIDER='lmstudio'
$env:LMSTUDIO_MODEL='civicvoice-step29'
lms server start --bind 127.0.0.1 --port 1234
lms load qwen3.5-4b --identifier civicvoice-step29 --context-length 4096
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000/assistant/. Select the consent checkbox to enable model requests. The status shows the model after a successful response and the fallback reason after a failed request. The token count sums usage from successful stages. The local Qwen instructions assume the installed LM Studio model used during development.

For Ollama, start the local service on port 11434, install a suitable model (for example `ollama pull qwen2.5:3b`), set `CIVICVOICE_PROVIDER=ollama` and `OLLAMA_MODEL=qwen2.5:3b`, and restart Next. For Gemini, use an unbilled project with available quota, set `CIVICVOICE_PROVIDER=gemini`, `GEMINI_MODEL=gemini-3.5-flash-lite` and `GEMINI_API_KEY` in private `.env.local`. Use synthetic examples for external-provider testing. Quotas vary by project. Check [active limits](https://ai.google.dev/gemini-api/docs/rate-limits) and the [model catalog](https://ai.google.dev/gemini-api/docs/models). Local structured chat uses the [Ollama API](https://docs.ollama.com/capabilities/structured-outputs).

In a separate shell with the server running, use `python -X utf8 tests/step29_live.py` for an opt-in model test with fictional data. Run `node --experimental-strip-types evaluation/live-petition.mjs` with the provider variables in that shell to exercise the three adapters' stages directly. Only the selected adapter receives data.

For static regression tests, start a fresh shell with `CIVICVOICE_STATIC_EXPORT=1`, then run:

```powershell
npm test
npm run lint
npm run build
npm run typecheck
python -m pip install -r tests/requirements-browser.txt
python -m playwright install chromium webkit firefox
npm run test:e2e
python -X utf8 tests/step29_browser.py
python -X utf8 tests/step28_browser.py
python scripts/package_release.py
```

See [architecture](AI_ARCHITECTURE.md), [validation results](PETITION_VALIDATION_REPORT.md) and [voice results](VOICE_TEST_RESULTS.md).

