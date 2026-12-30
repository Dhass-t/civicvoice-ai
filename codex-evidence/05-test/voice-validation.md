# Step 21 · Tamil voice validation · 30 December 2026

Implementation `e681402` passed lint, production build, type checking, 62/62 Node tests and [19/19 Chromium scenarios](voice-browser.json). The [classification gate](voice-classification.json) passed at 98/100 labels, 89/89 eligible scripted handoffs and zero incorrect scripted routes. Baseline was 56 Node tests and 17 browser scenarios. New tests include five Tamil text cases, unsupported hardware, command ambiguity, mock conflicts, construction failure recovery, delayed voices, correction and prevention of accidental confirmation. The production export includes `/`, `/demo/` and `/voice/`.

**Physical microphone, audible Tamil, independent citizen completion and PDF readability on Android are PENDING.** Use the [device setup](../../docs/real-device-testing.md) and [ten-case worksheet](../../docs/tamil-voice-test-cases.md). Record consent and anonymous measurements only.

## Scope and decisions

The owner requested a voice-first Tamil journey, English support, device diagnostics, collision protection, playback controls and reproducible acceptance checks. Baseline `9c36630` had browser recognition with a secure-context check, editable transcripts, retry, a timeout, language matching, asynchronous voice loading, replay, stop and text fallback. The Tamil browser success scenario injected transcripts. There was no spoken command path or real-device acceptance result.

- Reused the existing browser adapters and conversation state. The Tamil shortcut activates fixed prompts. Browsers may require a tap. Personal transcripts, fact lists and petition text require user-initiated playback. A remote voice can send text to its provider and recognition can send audio. The app never stores audio. Explicit local saving of approved or draft text is unchanged.
- Separate one-shot command and dictation buttons prevent ordinary complaint wording from executing commands. Exact commands, numbered corrections and deliberate touch confirmation keep handoff external. Repeated callbacks are ignored. Playback and capture share an exclusive tab lock, including during pause. Resume restarts the interrupted synthesis chunk. The stop square remains available without listening for speech while playing.
- Local recordings are optional and limited to reviewed static Tamil prompt keys. No recordings were supplied or invented. Without a Tamil voice, dynamic read-back needs a helper. No English voice is selected as a Tamil voice. No hosted model, paid calls, new dependency, model download, publication or deployment. Additional expenditure ₹0.
- Diagnostic page `/voice/` reports browser family, platform, secure context, microphone hints, API availability and matching voices. Synthetic test transcripts stay in component memory. Device detection can be incomplete. No audio was captured during automated tests.

## Local checks and repairs

- Tools included PowerShell, Git, Next.js static export, ESLint, TypeScript, Node, Python, Playwright, axe and OpenSSL. Initial lint flagged an internal anchor and ref access in an inline button renderer. Switched to Next Link and separate event bindings.
- First Chromium run passed 17/19. The new speed selector violated the form-free demo assertion and a correction command lost the retry label. Disabled the selector on the sample demo and tracked successful dictation independently. Rerun passed 19/19 with the assertions intact.
- PC loopback TLS check initially encountered sandbox denial creating the OpenSSL signal pipe. A permitted local retry verified HTTP 200 for `/voice/` using the generated test issuer, with no private key files left in the temporary folder. No trust store changes or phone connections were made.
- Headless Chrome 159 and Edge 159 on Windows exposed recognition APIs and a local en-US voice, with **no matching Tamil voice** in either run. Both showed a secure context and microphone permission prompt state. The diagnostics page fit 320 CSS pixels with zero selected axe violations. No audible playback or live recognition was attempted.
- Production validation uses mocked speech, synthetic text and a fixed directory date. Check desktop results separately from physical tests. Real speech quality, operating-system printing, pronunciation, screen readers, glyphs, timing and typing count require human observation.
