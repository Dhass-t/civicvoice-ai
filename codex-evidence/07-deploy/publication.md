# Public release · 31 December 2026

[Production](https://civicvoice-ai.vercel.app/) · [Guided demo](https://civicvoice-ai.vercel.app/demo/) · [Voice diagnostics](https://civicvoice-ai.vercel.app/voice/) · [Public repository](https://github.com/Dhass-t/civicvoice-ai)

## GitHub and automation

The owner authorized a fast-forward preserving original authorship. GitHub's public API returned all 38 expected commit IDs at [8c6b483](https://github.com/Dhass-t/civicvoice-ai/commit/8c6b48303b8f31b1c74c2c5504ffaaed72f8ae9e), including app release `5765f91`. The preflight scan found zero recognized credential patterns across 570 reachable Git objects and 43 archive entries. A privacy match was a public government source URL. These checks cover common patterns only.

[Production checks run 52953861075](https://github.com/Dhass-t/civicvoice-ai/actions/runs/52953861075) passed. GitHub reported success for dependency installation, lint, unit and integration tests, classification gates, production build, type check, release packaging, browser and accessibility checks and artifact retention. See the [local results](../05-test/final.md) for exact local counts.

## Production verification

Vercel CLI reported the Hobby plan and a READY production deployment `dpl_B7HLwPRFqRoM8nncD98yAF2T9paH`. Automatic repository linking returned HTTP 400 for insufficient integration access. Direct deployment with `vercel deploy --prebuilt --prod` published the [verified static release](release.md). GitHub Actions verifies changes. Deployment is manual. Additional expenditure was ₹0.

- Signed-out HTTPS returned 200 at all three app routes. A missing URL returned 404. The microphone policy allowed self on home and diagnostics and denied capture on the demo. All 40 public asset and page digests matched the ZIP, including Tamil font weights 400 and 600.
- First navigation exceeded the local test's three-second timeout. Using a 60-second navigation limit, all 11 checks passed in [headless Chromium](production.json). The production test reused [browser scenarios](../../tests/browser_qa.py) with the public base URL, synthetic data and the fixed directory date of 30 December 2026. Selected axe and focus checks passed. Demo widths covered 320, 390 and 1024 pixels.
- English and Tamil workflows exercised streetlight classification, Chennai handoff, location correction, an out-of-state safety block, petition approval, UTF-8 download and A4 PDF generation. Playwright saved one English page and four Tamil stress-test pages through Chromium PDF export. The print button used a test handler. Native phone download and printing require device checks. Tamil PDF text extraction remains unreliable.
- The [email and tracking scenario](../../tests/submission_history.py) inspected the draft recipient and contents, prevented mail launch and exercised local records, reload, follow-up, retention and deletion. [Reply tests](../../tests/reply_assistance.py) exercised pasted wording and a Tamil text file. The demo receipt was simulated. No government filing occurred.
- The browser exposed speech recognition, synthesis and media APIs. Initial microphone permission was prompt. A separate 360-pixel context with microphone access denied displayed the denied state. Tamil recognition transcripts and the blocked recognition event were simulated. No matching Tamil playback voice was detected. Real speech accuracy and audible playback remain open.

## Updated judging estimate

| Criterion | Estimate | Evidence and remaining gaps |
| --- | ---: | --- |
| Lifecycle Coverage and Depth | 27/30 | Both publication and hosted automation now have results. Planning is retrospective and field research is pending. |
| Codex Capability Use and Fit | 20/25 | Versioned fixes, independent fixtures and production diagnostics. Historical tool records remain incomplete. |
| Model and Reasoning-Effort Discipline | 13/20 | [Recovered settings](../model-usage.md) include six matched requests and distinguish medium and high effort. Earlier assignments, usage totals and comparative model experiments remain incomplete. |
| Working Result and Engineering Craft | 13/15 | Verified public release and multilingual browser workflows. Live speech, mobile printing and Tamil PDF extraction remain limitations. |
| Problem Worth Solving and Originality | 7/10 | Local petition preparation and correction have a specific use case. Comparative user benefit and office acceptance remain unmeasured. |
| **Total** | **80/100** | Independent estimate under the supplied weights. |

[Physical acceptance and citizen questionnaire](../../docs/pilot-acceptance.md)
