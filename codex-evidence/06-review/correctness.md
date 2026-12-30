# Correctness milestone · 30 December 2026

The owner requested a focused repair of location extraction, jurisdiction routing and government reply analysis after the independent review of `32f918f`. Baseline included the existing local reply work. Candidate `3d55e16` includes that work, its local-only playback path and the fixes. Tools included Git, PowerShell, Node, Next.js, TypeScript, ESLint, Playwright and axe. Additional spend was ₹0. No publication, real submissions or paid provider calls.

## Failures and repairs

| Baseline observation | Verified change |
| --- | --- |
| “A streetlight failed in the rain.” advanced to district with “the rain” as location. Approval checked the subject and description only. | Require a named place cue, recognized locality or numbered landmark. Check labelled, extracted and direct answers, review, routing and edited complaint approval. A reply clarification letter has a separate purpose and needs no street. |
| Bengaluru and BBMP received the general Tamil Nadu route. | Check for known conflicts first. Separate supported, unsupported, unknown and missing jurisdiction. Only supported cases can receive directory contacts. The Bengaluru path skips the GCC service question and permits paper preparation without official links. Recheck stored handoffs. |
| Explicit rejection and “Please appeal within 10 days” produced no findings. A trailing “not the original” suppressed address proof and the 5 January 2027 deadline. | Recognize explicit rejection wording, requests and appeal instructions separately. Scope exclusions to the request, preserve source excerpts and show durations as written. Selected findings can populate a clarification draft. No computed due date, legal advice or independently verified decision. |

## Verification

- [Nine regression groups](../../tests/correctness.test.mjs) went from 0/9 before edits to 5/9 after location and jurisdiction repairs and 9/9 after reply repairs. The baseline included a missing jurisdiction API assertion. The old approval fixture now asserts rejection of missing location before testing other gates with a valid street. The history edit fixture uses a changed street. The browser reply check retains the original excerpts and expects two additional action excerpts.
- The prior audit recorded 47 Node and 15 browser passes with local reply work. This run passed 56/56 Node tests and [17/17 Chromium scenarios](correctness-browser.json), including two new flows for invalid location, unsupported routing, edited approval, quoted reply findings and selected follow-up. Lint, static build and typecheck passed. Node printed experimental type-stripping and module detection warnings.
- The first integration command shortened console output via PowerShell and returned −1 for the gate. The [direct command](../../docs/ci.md) exited 0 untruncated. [Results](correctness-evaluation.json) remain 98/100 labels, 89/89 scripted handoffs, 20/20 missing locations, 11/11 blocks and 10/10 duplicate rejections. Fixtures and thresholds unchanged.
- Rules do not geocode or resolve asset ownership. Place vocabulary and out-of-state cues are limited. Unrecognized areas may require clarification. Replies support pasted text or UTF-8 text files and may miss unfamiliar wording. Confirm against the source. Device speech, fluent Tamil review, screen readers and physical print remain open.
