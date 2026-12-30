# Independent repository review · 30 December 2026

**65/100 estimated. Ready for a local demonstration. Public access and live Tamil completion remain unverified.** This is my judgment of candidate `1c0766f`, following baseline `0446f03`. I used the five exact categories and weights in the [evidence pack](../CODEX_EVIDENCE_PACK.md). No separate organizer rules, scoring anchors, deadline or final workshop labels were available in the repository. The marks are estimates, with no inferred eligibility or penalty for using deterministic rules.

| Criterion | Marks | Basis and deductions |
| --- | ---: | --- |
| Lifecycle Coverage and Depth | 22/30 | [Discovery](01-understand/record.md), [roadmap](../docs/development-roadmap.md), builds and [before/after QA](../docs/test-report.md) trace concrete decisions. Planning was mapped retrospectively. [Deploy](07-deploy/record.md) and [automation](08-automate/record.md) end at local checks. Participant validation is missing. |
| Codex Capability Use and Fit | 18/25 | [Contributor instructions](../AGENTS.md), [speech work](04-build/browser-speech.md), [review](06-review/record.md) and [workflow](../.github/workflows/production-checks.yml) show sensible tool choices and regression work. Prompt summaries and commits support outputs. They cannot establish who made each decision or reproduce missing sessions. |
| Model and Reasoning-Effort Discipline | 8/20 | [Ledger](model-usage.md) separates development recommendations, environment-reported names and app inference. No verified effort settings, several missing model names, no usage totals or evidence comparing cost and outcomes. Historical stage notes sometimes say unconfirmed where the later ledger supplies a name. |
| Working Result and Engineering Craft | 11/15 | Reproducible static export, review gates, print, history, expiry and browser checks. Recognition success used a mock. [Tamil PDF extraction](05-test/pdf-after.json) failed sampled exact matches. Device speech, physical print and screen-reader completion remain open. |
| Problem Worth Solving and Originality | 6/10 | [Research](../docs/problem-research.md) identifies concrete form friction. [Alternatives](../docs/competitor-analysis.md) already cover phone intake, voice, tracking or letters. No comparative trial, office acceptance or measurable resident benefit. |

## What the checks establish

The owner requested a strict repository audit, scoped repairs, retesting and a three-minute Tamil walkthrough. I inspected Git, source, the installed static-export guide, records and test output. Git history spans 29–30 December before this review. Commits `534eaca` and `d36ebeb` show QA and review repairs, `5355502` adds the demo and `2363822` adds the gate. The dates cannot establish a month of activity or sole authorship. Local main was 21 commits ahead of its tracking ref at intake. No remote was queried.

- Reproduced “no water in the vending machine” as a water complaint with a machine for an address, and “in the evening yesterday” as a street location. Narrowed these English matches in [draft.ts](../src/lib/draft.ts), added [regressions](../tests/qa-intake.test.mjs) and a [Tamil browser test](../tests/browser_qa.py). This addresses the known CV-044 example. Broader context and negation remain brittle.
- Git archive of `1c0766f`, Node 22.14.0, existing installed dependencies, Windows. Lint, 39/39 Node tests, build, typecheck, [Chrome scenarios](judge-browser.json) and [classification gate](judge-classification.json) passed. The nested archive triggered a Next.js lockfile warning. The separate working tree including pre-existing reply work passed 47/47 Node and 15/15 Chrome checks. Reply assistance earns no release credit.
- Initial sandbox build hit a worker permission error. Retried with permission. The PowerShell npm invocation omitted the gate flag in its echoed command. Reran directly with `--check` as documented in [CI](../docs/ci.md). The workflow specifies report retention for seven days. Upload and execution on GitHub remain unevidenced.
- Exact labels rose from 97 to 98 on the same 100 synthetic cases (37/39 English, 31/31 Tamil, 30/30 mixed). CV-030 and CV-100 still confuse ambiguous and unsupported. The [evaluator](../evaluation/run.mjs) appends explicit locations and corrects facts before routing. It detected 20/20 missing locations, blocked 11/11 incomplete cases, rejected 10/10 duplicate attempts and matched 89/89 eligible routes on a fixed date. This cannot estimate unseen accuracy.
- The new test injects Tamil recognition results, replaces the landmark by re-recording, confirms facts, checks 1913 and reaches approved print controls without typing. It measures UI behavior only. The browser may send real audio to its provider. Print, local history and channel guidance are implemented. Official filing is external, status is self-reported and the demo receipt is fictional. No live submission, paid inference, push or deployment occurred.

## Questions I would ask on stage

1. **Why use this instead of 1913 or 1100?** Show the corrected landmark carried into a reusable Tamil petition. Faster completion remains a hypothesis.
2. **What is AI here?** Browser speech depends on the provider. The app uses deterministic extraction, routing and templates. Experimental Whisper is outside the release.
3. **How can routing beat classification?** The script supplies corrections and service ownership. Show the [routing conditions](../src/lib/routing.ts) and the fallback for a conflicting owner.
4. **Can a resident finish without a keyboard?** Show the [speech and tap journey](../DEMO_SCRIPT.md). Confirmation requires taps. A real microphone, accents and reliable Tamil playback still need testing.
5. **How do I know the city received it?** Only the external authority can provide that evidence. Local records and simulated IDs cannot.
6. **Where is evidence of model choice?** Show the ledger, distinguish recommendations from actual settings and acknowledge missing records.

## Highest-impact improvements and final checklist

In priority order, with boxes reflecting evidence at review time.

- [ ] Obtain the organizer rubric and dates. Map workshop names and attach redacted, authentic model and effort records where available. Leave unavailable settings unknown.
- [ ] With owner authorization, publish the reviewed commit, link a passing hosted workflow and verify signed-out HTTPS access to both routes, headers and microphone behavior. Keep private data and local drafts out of artifacts.
- [ ] Rehearse with a fluent Tamil speaker on a phone. Record device, permission outcome, retries, time and completion using synthetic details. Check playback, a screen reader, physical A4 glyphs and PDF text extraction.
- [ ] Compare against an existing helpline or form with consenting residents. Measure unaided completion and corrections. Confirm office requirements and recheck the [directory](../src/lib/directory.json) before 29 March 2027.
- [ ] Freeze fresh independently labelled cases including colloquial Tamil, mixed speech, incidental keywords and ownership conflicts. Report uncorrected and reviewed routing separately.
- [x] Keep the committed candidate separate from reply work, retain local test results and link the [brief](../SUBMISSION.md) and [timed script](../DEMO_SCRIPT.md).
- [x] Label the simulated receipt and separate it from the main citizen flow. Keep the microphone-free fallback ready.

The defensible originality claim is the combination of correction, reviewed Tamil output and dated local channel guidance. Samadhan Didi already advertises multilingual voice intake and Nyaykar advertises Tamil voice and PDF letters according to the repository comparison. Avoid first-of-kind or proven superiority claims.
