# Step 27 · Local release 5765f91

30 December 2026 · Windows · Node 22.14.0 · npm 10.9.2 · Python 3.13.11. Owner request summarized · complete Steps 22–27 at zero additional budget, retain failures and verify a local release without publishing. [Model ledger](../model-usage.md) · [Clean checkout and archive](../07-deploy/release.md) · [CI commands](../../docs/ci.md)

## Verification

| Check | Result |
| --- | --- |
| Clean local clone with locked dependencies | Lint passed, 65/65 Node tests, production static build and type check passed. No dependency changes since clean install. |
| Original [100-case gate](final-classification.json) | 98 labels, 37/39 English, 31/31 Tamil and 30/30 mixed. CV-030 and CV-100 missed. 89/89 eligible handoffs after scripted review, zero incorrect routes, 20/20 missing locations detected, 11/11 blocks and 10/10 duplicates. |
| [Challenge](holdout-after.json) and [second set](unseen-retest.json) | Final JSON matched both stored reports. Labels 32/36 and 20/24. Locations 35/36 and 24/24. Deadline field checks 6/6 and 4/4. [Original results and retest limits](../../docs/ai-evaluation.md) |
| [Chromium](final-chromium.json), [Chrome](final-chrome.json), [Edge](final-msedge.json) | Each passed the same 19 scenarios on the clean export, including corrections, route safety, both petition languages, PDF, text, history, drafts, reply assistance, simulated receipt and mocked voice. No real government call. |
| [Firefox and WebKit](final-engines.json) | Each passed the same four focused checks locally on the final app source. These cover demo, accessibility, missing address and reply instructions. No native mobile claim. |
| Accessibility | Selected axe WCAG tags, keyboard focus, validation and overflow checks passed. Scanned home, language, intake, required error, Tamil intake, diagnostics and both demo languages. Full WCAG conformance and real assistive technology remain unverified. |
| [Print diagnostics](final-pdf.json) | English one page, stress-test Tamil four pages. A4 dimensions, embedded fonts and page content checks passed. Tamil subject and address did not round-trip through pypdf. ASCII reference matched. |

Browser tests used a fixed synthetic directory date of 2026-12-30. Playwright ran via local HTTP. The packaged demo also ran without the fixed test clock. No paid provider calls, production credentials or outbound filings.

## Final failures and repairs

- On WebKit 26.0 the first Tab landed on the brand button. A focused browser probe reproduced it. Explicit tab index zero on the native skip link restored keyboard order. Reused the unchanged focus assertion in [four scenarios on Firefox and WebKit](../../tests/engine_smoke.py) and the full Chromium-family runs.
- PDFium rendered all five sample pages for inspection. The subject and address were visible, with no obvious clipping. PDFium extraction inserted extra spaces and pypdf missed both Tamil samples. The approved petition now offers a separate UTF-8 download. [Regression checks](../../tests/petition_print.py) confirm exact subject, location, evidence and reference and withdrawal after edits. PDF extraction remains unreliable. Files downloaded by the resident persist separately from browser history.
- See [archive validation](../07-deploy/release.md) for the first harness encoding failure. [Step 22](../../docs/ai-evaluation.md) retains extraction failures and independent first-run results. The four missed classifications on the second set returned unsupported. The set is synthetic and authored within this project.

## Strict estimated judging score

| User-supplied criterion | Estimate | Basis and deduction |
| --- | ---: | --- |
| Lifecycle Coverage and Depth | 24/30 | [All eight stages](../evidence-index.md) have artifacts. Planning was mapped retrospectively. Interviews, public deployment and hosted execution are missing. |
| Codex Capability Use and Fit | 19/25 | [Traceable implementation and repair](../../CODEX_EVIDENCE_PACK.md), fixture comparisons, browser debugging and packaging. Historical tool logs and independent reproduction evidence are incomplete. |
| Model and Reasoning-Effort Discipline | 8/20 | Recommendations tied to risk, some session-reported names, no confirmed effort settings, usage totals or evidence of comparative model selection. |
| Working Result and Engineering Craft | 12/15 | Clean build, broad desktop coverage and safety gates. Real speech and phone use unverified. Tamil PDF text extraction still fails. |
| Problem Worth Solving and Originality | 7/10 | Concrete local correction and printable handoff workflow. [Existing alternatives](../../docs/competitor-analysis.md) overlap. Comparative benefit and acceptance need participants. |
| **Total** | **70/100** | Local estimate under the supplied weights. No official adjudication. |

Priority after local release · validate live Tamil and English on devices, recruit independent speakers and label unseen examples, confirm printed Tamil and office acceptance, then record authorized hosted CI and signed-out deployment results.
