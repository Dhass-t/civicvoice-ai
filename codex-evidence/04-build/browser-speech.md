# Browser speech implementation

On 2026-12-29 the owner requested the feasibility report's speech architecture for Tamil and English. The implementation uses native recognition with ta-IN and en-IN, and browser synthesis with a matching voice. It prefers voices reported as local and discloses possible remote audio processing before microphone use and possible remote text processing before readback. The application keeps draft text in memory and creates no recording file. It needs no API key. Whisper remains experimental while inference quality and download cost are unverified. [Feasibility report](../../docs/feasibility-report.md), [SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [Voice locality](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService)

Recognition reports waiting for permission, recording, processing and completion. A fresh attempt replaces the description only when a transcript is delivered. Cancel, denial, timeout and failure leave the existing description intact. Instructions and the complaint can be read aloud on request. Replay synthesizes the current text again, including corrections. Typed input and the visible instructions stay available on browsers without speech capabilities.

## Automated verification

Thirteen unit tests passed, including eleven mock speech cases for both locales, stop, retry, cancellation, timeout, missing capability, voice selection and synthesis events. Lint, strict TypeScript and the static production build passed. The initial build flagged a possibly undefined synthesis engine inside a nested callback. A closure that preserves the narrowed engine type resolved the error.

A Chrome 159 smoke check on the static export passed with mock APIs for permission denial, retry, recording stop, transcript display, spoken instructions, readback and replay after correcting text.

## Device and accuracy verification

The mock results measure control flow. Recognition accuracy, pronunciation and playback audibility remain unverified. Record device, browser, locale, microphone permission result and whether a matching voice is local or remote in a separate manual check. Use fictional Tamil and English complaints with a street name and issue, then compare the transcript against each expected fact. Try denial, silence, cancellation, retry, correction and replay. Record counts and any incorrect critical facts before claiming accuracy. Earlier headless browser capability observations are in the feasibility report.
