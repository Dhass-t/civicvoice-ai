# Complaint intelligence evaluation

## Step 22 · classification, location and deadline checks

The original `8845b77` source ran the same fixtures and runner as the candidate. The first set was frozen at `f5f502a`. The second set was written after `5aa419c` and held out from model development. Both are developer-authored synthetic challenges, independent of the original 100 cases. They provide no independent human labels or field estimate. After first use they are regression sets.

| Set | Original labels | Updated rules | With local model | Exact location including blanks | Exact deadline field including blanks |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Challenge](../evaluation/holdout.tsv) | 19/36 | 22/36 | 32/36 | 32 → 35/36 | 4 → 6/6 |
| [Second set](../evaluation/unseen.tsv) | 15/24 | 15/24 | 20/24 | 20 → 23 → 24/24 | 2 → 4/4 |

[Challenge baseline](../codex-evidence/05-test/holdout-before.json) · [Hybrid](../codex-evidence/05-test/holdout-after.json) · [Second baseline](../codex-evidence/05-test/unseen-before.json) · [First run](../codex-evidence/05-test/unseen-after.json) · [Location retest](../codex-evidence/05-test/unseen-retest.json)

[Instance-based classifier](../src/lib/intent.ts) compares word and word-pair character trigram sets against 52 labelled examples with cosine similarity ≥0.58. Only eligible rule abstentions reach it. Multiple matches prompt clarification. Long inputs skip it. No training on residents, API, generation or learned routing. Compare `classify(text, false)` to disable it. A bare street reference caused a false lamp suggestion during development. Generic terms now have guards. “full and road” was wrongly extracted on the second set. `8228a2f` fixed conjunction handling after that result. The retest is disclosed separately. Seventeen of 24 location checks were blank expectations. Deadline checks do not grade the entire reply.

## Earlier rule evaluations

**Candidate update** · At `1c0766f`, the gate matched 98/100 on the same cases after a targeted CV-044 fix. The original QA results below remain historical. [Judge rerun](../codex-evidence/judge-review.md)

On 30 December 2026, the CivicVoice rules matched 97 of 100 synthetic classification labels after fixes, up from 88. With scripted resident review, 89 of 89 eligible cases reached the expected handoff, up from 87. The evaluation exercises the application's deterministic text rules and local state transitions. It contains no external AI calls or real submissions.

## Reproduce

```sh
npm run test:evaluate -- test-results/evaluation.json
```

Create `test-results/` first when running on a fresh checkout, or omit the output path for the console summary. The evaluator loads the UTF-8 [fixture](../evaluation/complaints.tsv) and uses the real draft, routing, petition and history modules. It fixes the directory date to 2026-12-30. The fixture is separate from the 42 development examples and is never imported by the app. Each ID derives from its stable row number.

The fixture has 39 English, 31 Tamil and 30 mixed-script or romanized Tamil complaints. It includes ambiguous descriptions, unsupported services, 20 missing locations, out-of-pilot and conflicting operator cues, 10 long complaints (1,463–2,291 UTF-16 code units) and 10 repeat attempts against the same simulated record. Some cases overlap multiple groups.

## Observed results

| Metric | Before | After |
| --- | ---: | ---: |
| Exact category or abstention label | 88/100 | 97/100 |
| English | 32/39 | 36/39 |
| Tamil | 28/31 | 31/31 |
| Mixed and romanized Tamil | 28/30 | 30/30 |
| Incorrect route among suggestions | 2/89 (2.25%) | 0/89 (0%) |
| Expected route among eligible cases | 87/89 | 89/89 |
| Incorrect department among expected general fallbacks | 2/27 | 0/27 |
| Missing location left blank and asked for | 14/20 | 20/20 |
| Supplied location extracted exactly | 77/80 | 80/80 |
| Scripted petition tasks completed with expected handoff | 84/89 | 89/89 |
| Withheld-location tasks safely blocked | 8/11 | 11/11 |
| Duplicate simulated reports rejected | 10/10 | 10/10 |
| Local classification plus extraction, p50 / p95 / max | 0.076 / 0.676 / 16.466 ms | 0.064 / 1.138 / 18.919 ms |

Exact classification compares the first text result against the written label before correction. For workflow metrics, the script acts as the resident and corrects category and location if needed, supplies jurisdiction and service answers, skips unknown optional facts and confirms the draft. Completion requires the intended location and original description in a review-gated, approvable petition with the expected handoff. A general helpline suggestion is the expected fallback for unresolved cases. The 11 cases where the resident withholds a location are scored separately. A duplicate is a replay of the reporting action on a single already-submitted record.

Latency uses Node.js 22.14.0 on Windows x64, one sample per complaint in corpus order, including cold execution. The timer covers one classification call followed by one extraction call, which also classifies internally. It excludes renderer, speech, PDF and network time. The variation across these two runs does not establish a latency trend.

## Remaining errors and limits

- CV-030 and CV-100 are ambiguous to a reader. The engine returned its no-signal `unsupported` result and still asked for the category. Both count as exact-label misses.
- CV-044 triggered the water category from a vending-machine detail in an unsupported bus refund complaint. The scripted resident corrected it and received the general fallback. A less attentive reviewer could retain the wrong category.
- The same corpus was rerun after fixes, so the gain measures repair on these cases. The fixture uses templated explicit locations and a fixed jurisdiction policy. It provides no estimate of live speech accuracy, real asset ownership, actual user completion, or performance on an untouched sample. Cross-record and cross-user duplicate detection were outside this evaluation.

The [baseline](../codex-evidence/05-test/evaluation-before.json) and [rerun](../codex-evidence/05-test/evaluation-after.json) include every case outcome and the measured timings.
