# Manual recording production release

On 2 January 2027 the owner requested public deployment. Vercel CLI deployed the application files and build configuration from Git commit `7e1e5eb` to the existing [production project](https://vercel.com/dhas97/civicvoice-ai/27gVHD3MGVdt3bARdP6vV2M378tK). Local environment files, test audio and evidence were excluded. The Git remote was unchanged.

On the public alias, [home](https://civicvoice-ai.vercel.app/), [voice diagnostics](https://civicvoice-ai.vercel.app/voice/) and [assistant](https://civicvoice-ai.vercel.app/assistant/) returned HTTP 200 and allowed same-origin microphone access. The transcription GET returned available. The consent-gated transcription button was disabled before consent.

Playwright used desktop Chrome with Pixel 5 emulation and the synthetic pauses WAV from the [recording tests](../05-test/manual-recording.md). Non-GET requests were blocked. The timer reached 00:49 before manual stop. The decoded clip lasted 49.14 seconds. Signal checks found sound in seconds 0–3 and 45–48 with quiet in seconds 27–40 inside the 20-second pause. Playback advanced successfully. No physical phone, human microphone, live Gemini call or transcription accuracy test was performed.
