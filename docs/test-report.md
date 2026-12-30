# CivicVoice AI QA report

See [Step 27 verification](../codex-evidence/05-test/final.md) for the integrated candidate.

## Original QA milestone

On 30 December 2026, the production export passed 10 of 10 Playwright scenarios and the working tree passed 43 of 43 Node tests. Three reproduced application defects were fixed and retested. Tamil PDF text extraction remains a known issue. The [evaluation report](ai-evaluation.md) covers classification, routing, task completion and latency separately.

## Results

| Check | Before | After |
| --- | ---: | ---: |
| Node unit and integration tests | 38/38 (100%) | 43/43 (100%) |
| Playwright scenarios on Chrome | 7/10 (70%) | 10/10 (100%) |
| Lint and TypeScript | | Both passed |
| Production static build | Passed | Passed |

The browser suite ran on desktop Chrome 159.0.8154.113 at 320 or 390 CSS pixels with loopback-only requests. The Node run used v22.14.0 on Windows. Counts include the reply-assistance work already present in the local working tree. The QA commit excludes those pre-existing changes. The browser runner includes the reply scenario when its test module is present.

An isolated snapshot of QA commit `534eaca` built successfully and passed its 35 Node tests and 9 browser scenarios. The standalone evaluator reproduced 97 of 100 exact labels. [Standalone browser results](../codex-evidence/05-test/browser-commit.json)

The first browser run passed 5 of 10. Two assertions matched both the intended application alert and Next.js's route announcer. Scoping those selectors and rerunning against the unchanged baseline established 7 of 10 before any app fixes were built. [First run](../codex-evidence/05-test/browser-initial.json), [comparable baseline](../codex-evidence/05-test/browser-before.json), [final run](../codex-evidence/05-test/browser-after.json)

## Defects reproduced and fixed

| Initial behavior | Verified after the fix |
| --- | --- |
| A weekday or time phrase could fill the missing address and bypass the location question. An incidental place phrase could displace an explicitly labelled location. | Temporal phrases no longer supply the address in the reproduced cases. Explicit location labels take precedence, conflicting labels stay blank, and a missing address prompts for correction before review. |
| A road managed by the highways authority or lighting associated with a gated property could receive a Greater Chennai department suggestion. | The ownership-conflict cases receive the general Tamil Nadu fallback after confirmation. Supported department routes and directory-expiry checks still pass. |
| The visible required-field message had no programmatic connection to the input. | The focused invalid field references its visible error by ID. Keyboard skip-link navigation, focus changes, Tamil document language and tested screens at 320 CSS pixels pass. |

## Coverage

- Unit and integration checks exercise classification, extraction, conversation corrections, review gating, directory expiry, petition generation, mock speech, reply validation and local history transitions.
- Playwright runs the exported app through bilingual intake, petition approval and revision, reply parsing, local history, follow-up, stale writes, retention and deletion. It verifies microphone denial with a mock recognizer and storage-denial recovery with a browser API stub.
- The demo requires explicit confirmation, labels the submission as simulated, keeps it separate from personal records and makes no external request in the mock-submission scenario. A separate browser check covers reporting a fictional personal submission and manually entering a fictional acknowledgement.
- axe-core checks selected WCAG 2.0, 2.1 and 2.2 A/AA rules across five intake states. Keyboard, focus, field association, language and narrow-width assertions supplement the scan. This is limited automated coverage.
- Chromium generated one English and four Tamil A4 pages. Assertions verified dimensions, paragraph markers, approval gating, print-only content and preservation of the reference. Windows PDF rasterization showed wrapping, margins, page breaks and signature placement across all five pages. Font streams were embedded. pypdf recovered the ASCII reference but failed exact normalized extraction of the sampled Tamil subject word and location. [PDF diagnostics](../codex-evidence/05-test/pdf-after.json)

## Reproduce

```sh
npm ci
python -m pip install -r tests/requirements-browser.txt
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run test:evaluate
python -X utf8 tests/pdf_diagnostics.py
```

The browser suite serves `out/` on a random loopback port. It uses installed Chrome by default. To use bundled Chromium, run `python -m playwright install chromium` and set `CIVICVOICE_BROWSER=chromium`. Set `CIVICVOICE_BROWSER_REPORT` to retain a named JSON report. The browser handoff cases and corpus evaluator use a fixed fixture date. PDFs and the default report are in the ignored `test-results/` directory.

Live speech, fluent review of printed Tamil, physical printer output, real phones, screen-reader walkthroughs, current asset ownership and resident task completion remain open. No submission or acknowledgement was sent to a government office.
