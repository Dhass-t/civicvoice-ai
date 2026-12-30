# CivicVoice AI engineering review

[Follow-up failure and repair record](../codex-evidence/06-review/correctness.md) · Candidate `3d55e16` includes location, routing and reply fixes. The original findings follow.

**30 December 2026 · Greater Chennai pilot**

The static export is suitable for supervised testing with synthetic complaints. Public use still needs device and language validation, a current channel check and a hosting review. The highest-impact defects reproduced here were a stale government handoff after editing a petition and personal details surviving the stated retention window.

The review covered the working tree at `27592bf`, including local reply-assistance changes. Fixes are in `d36ebeb`. Severity reflects the consequence for a resident. High covers likely misdirection or unintended retention of personal information. Medium covers incorrect facts, blocked tasks or material gaps in validation. Low covers maintainability and efficiency risks.

## Findings and fixes

| Severity and status | Evidence and user impact | Change or recommended action |
| --- | --- | --- |
| High · fixed for new edits | In Chrome, changing the district from Chennai to Madurai and approving still exposed the original portal. The preview and new save used the conversation destination, while edits in history retained the old route ID. | The [petition comparison](../src/lib/petition.ts) checks location, district, recipient, subject, description and action. [Intake](../src/components/citizen-journey.tsx), [saved revisions](../src/lib/complaint-history.ts) and [follow-ups](../src/components/complaint-history.tsx) now withhold stale handoffs. Printing remains available. Confirm changed facts through intake to receive a new suggestion. |
| High · fixed for dated records | The [history loader](../src/lib/complaint-store.ts) skipped incompatible records before checking age. A synthetic sender remained in IndexedDB after 91 days and was invisible in the deletion UI. | Check age before schema validation in the same transaction. The browser regression retains a one-day-old incompatible row and removes the expired one. Records without a usable timestamp still need a recovery or explicitly confirmed cleanup path. |
| High · mitigated | The original save prompt mentioned sender and reference storage but omitted shared-profile access and retention. Anyone using that profile can reopen saved letters. | The [English and Tamil notices](../src/lib/history-messages.ts) now disclose access, deletion and the 90-day rule before saving. Keep saving optional. For shared kiosks, use an isolated browser session and verify cleanup before allowing personal data. |
| Medium · fixed for reproduced inputs | [Routing](../src/lib/routing.ts) accepted a GCC match for a road at NH-45. Tamil railway wording also lacked an ownership exclusion. | Hyphenated national highway identifiers and Tamil railway references now fall back to general help. Check actual asset ownership with the receiving office before relying on the directory. A nearby railway landmark can also trigger this conservative fallback. |
| Medium · fixed for reproduced inputs | [Location extraction](../src/lib/draft.ts) accepted “9 pm yesterday”, “a row” and “night on Monday” as addresses. An address could also include a trailing weekday. | Reject those temporal phrases, ask for a missing address and preserve names such as Monday Road. Expand independent testing with informal Tamil and mixed speech transcripts. |

## Remaining findings

| Severity | Evidence and impact | Recommended action |
| --- | --- | --- |
| High | Older [saved snapshots](../src/lib/complaint-history.ts) contain a route ID and final letter without the original reviewed category and service. A historical mismatch cannot always be reconstructed. | Ask residents to reconfirm jurisdiction and operator before using old handoffs. Version future saved routing facts and require revalidation when the rules change. |
| Medium | [Classification](../src/lib/draft.ts) still misses CV-030, CV-044 and CV-100. The vending-machine refund example triggers drinking water. The other two vague complaints prompt for category with the unsupported label. | Preserve fact review. Test a fresh, independently labelled corpus with incidental keywords and negation before broadening rules. |
| Medium | [Speech capture](../src/components/capture.tsx) uses a browser recognizer and may send audio to its provider. [Read-back](../src/components/speech-playback.tsx) can use remote voices. Pasted replies use a local-only voice in the working tree. The [journey](../src/components/citizen-journey.tsx) still requires controls for category, operator and confirmation. | Test Tamil recognition, correction and audible disclosures on target phones. Add voice selection and confirmation with explicit review before claiming hands-free completion. Verify the text path with TalkBack and VoiceOver. |
| Medium | [PDF diagnostics](../codex-evidence/05-test/pdf-after.json) found the ASCII reference but missed two normalized Tamil samples. The current browser run passed page geometry and paragraph markers. Search and copy may still fail. | Have a fluent reader inspect printed pages and test extraction with a second reader before relying on searchable Tamil PDFs. |
| Medium | [Local storage](../src/lib/complaint-store.ts) cleans up when history opens. An already-open tab can display its previous in-memory copy after deletion elsewhere. Revision checks reject stale writes. | Refresh or invalidate deleted records across tabs without discarding unsaved edits silently. Verify cleanup on shared devices. |
| Low | [Strict TypeScript](../tsconfig.json) and discriminated conversation events constrain transitions, but [draft fields](../src/lib/draft.ts) use strings and the UI maps categories by array position. A reorder could mismatch translated labels. | Use literal category and service keys with typed translation maps and retain runtime validation for stored values. |
| Low | The [client journey](../src/components/citizen-journey.tsx) imports the major screens eagerly. Eight JavaScript and CSS assets referenced by the working-tree home HTML totalled 690,993 bytes, or 209,187 bytes when compressed individually with Python gzip. [History](../src/lib/complaint-store.ts) reads all saved letters to list subjects. | Measure actual transfer and interaction time on a low-end phone. Consider lazy loading secondary screens and paginating history if measurements show delays. |

## Architecture, privacy and operating cost

The [Next configuration](../next.config.ts) exports static files. Deterministic modules handle intake, routing, petition generation and history transitions. The UI owns browser capabilities and explicit local saves. The reviewed app source contained no direct fetch, analytics beacon, provider key use or complaint logging. The home HTML referenced no external scripts or styles. Tamil fonts are bundled through [the layout](../app/layout.tsx). The [email composer](../src/lib/submission.ts) builds a local draft and allows manual copying for oversized messages. Opening the email client transfers the draft to that application.

No paid API or hosted database was required for these flows. Browser speech availability, network data, hosting quotas, printing and third-party services remain outside that measurement. No paid calls, deployment or real submission occurred.

## Verification and release decision

The working tree passed lint, strict type checking, production build, 46 Node tests and 12 Chrome scenarios. The [browser baseline](../codex-evidence/06-review/browser-before.json) passed 10 of 12. The [rerun](../codex-evidence/06-review/browser-after.json) passed both regressions, denial paths, simulated reporting, stale writes, bilingual A4 output and limited keyboard, focus, axe and narrow-screen checks. Desktop viewports of 320 and 390 CSS pixels leave physical keyboards, zoom, real screens and assistive technology unverified.

The [100-case evaluator](../evaluation/run.mjs) matched 97 labels, detected 20 of 20 missing locations, blocked all 11 withheld-address cases and rejected 10 repeat reports. All 89 eligible handoffs matched after scripted corrections. Local classification plus extraction took 0.067 ms at the median and 1.273 ms at p95 in this run. The repeated synthetic corpus and corrected answers limit generalization to residents. [Evaluation method](ai-evaluation.md)

Before public use, recheck the [directory](../src/lib/directory.json) against official sources and accepted methods before its 2027-03-29 cutoff. Verify delivery from the intended HTTPS host, response headers, caching of directory updates, and microphone permissions. Publish only the generated export. This review tested local behavior and the checked-in routing policy. Live office acceptance, host configuration and a real-device accessibility sign-off remain open.
