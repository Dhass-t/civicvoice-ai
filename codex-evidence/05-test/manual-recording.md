# Manual recording investigation

The owner reported early cutoffs during speech and pauses and requested independent manual recording. Baseline commit `561c748`. No actual citizen audio, keys, transcripts or paid calls were used.

## What stopped

The public [assistant](https://civicvoice-ai.vercel.app/assistant/) served chunk `39dxdg4cc0s9t.js` during this check. It had a 45-second recognition timeout, aborted after a final phrase, and treated recognition end as no speech. In desktop Chrome, a synthetic final recognition event caused abort, removed Stop and left zero audio elements. This read-only test blocked all non-GET requests. The public transcription endpoint returned 404. The exact event on the owner's device remains unknown. Git deployment is disabled in vercel.json.

The local baseline had no getUserMedia stream or MediaRecorder. It requested continuous recognition for complaint fields only. Missing continuous support, three empty ends, a recognition error, a 45-second short answer or five-minute dictation timeout, or hiding the page could end input. The diagnostic screen still took one phrase. The capability effect cleaned up on unmount and keyed language or field changes. I found no ordinary React rerender that stopped it. The tab audio lock prevented simultaneous guidance and recognition. No application silence detector was present.

## Replacement

- `src/lib/recorder.ts` owns a microphone stream, one MediaRecorder, a Web Audio level meter, timers and track cleanup. The timer measures unpaused time. Only the optional caption engine restarts. Stale events are ignored and revisions replace the current phrase list. Live captions can contain recognition errors. The meter never triggers stop.
- `src/lib/speech.ts`, `src/components/capture.tsx`, `src/components/manual-recorder.tsx`, `src/components/petition-assistant.tsx`, `src/lib/messages.ts` and `app/voice/page.tsx` share audio ownership, block overlapping playback and editing during capture, and support manual review. Commands remain single utterances. Browsers without recording support receive an explicit warning when only dictation is available.
- In-memory compressed audio is released on confirmation, explicit discard or unmount. The user can save a private copy before confirming. Final chunks arrive before playback. On unexpected termination the app offers available bytes and warns the clip may be incomplete. A five-second fallback applies only after stopping. A browser or OS process kill can still destroy unsaved audio. Keep the screen awake. [MDN documents delayed data events on Android screen lock](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/dataavailable_event).
- `pages/api/petition/transcribe.ts` and `server/transcription.ts` accept an explicit consent header, same-origin binary POST, supported language and checked audio container. The route uses existing Gemini environment variables and the Google SDK with storage disabled. No app-side file persistence. The cloud service receives the whole clip only on request. Optional browser captions can separately send audio to the browser's speech provider. Treat all generated text as a draft.
- The recorder requests 32 kbps. Actual bitrate varies. I chose about 16 MB for in-tab capture and 4,000,000 bytes for the binary request, below [Vercel's default 4.5 MB limit](https://vercel.com/docs/functions/limitations). Delayed chunks may cross the limit. [Gemini audio documentation](https://ai.google.dev/gemini-api/docs/audio) lists WebM, Ogg and M4A. Verify availability for the configured model before rollout. The route checks container signatures, not full media decoding. Existing firewall rules should include the nested route. Local rate limiting is per instance without shared Redis. The deployment needs a full Next build with server-only configuration. A static export cannot run this endpoint.

## Observations

Windows desktop Chrome 159.0.8154.113 used real getUserMedia, MediaRecorder, Web Audio decoding and playback with synthetic WAV input through Chrome's fake audio device. English and Tamil samples looped. Mixed speech used concatenated Tamil and English synthesis. These checks measure capture continuity and playable output. They do not assess human pronunciation, translation or ASR accuracy.

| Input | Decoded result |
|---|---|
| English 10 s | 10.14 s, 39,861 bytes |
| Tamil 60 s | 60.84 s, 234,509 bytes |
| English 180 s | 182.16 s, 718,096 bytes. The timer read 03:02 after automation overhead |
| 5, 10 and 20 s silence between clips | 49.86 s. Detected 4, 9 and 19 fully silent one-second bins, with audio after each gap |
| Mixed speech, manual pause and resume | 13.50 s. Timer held during the three-second pause and audio continued after resume |

The pause and mixed tests used Pixel 5 emulation on desktop Chrome. No physical Android, real microphone, live Gemini, real browser recognition accuracy or new Vercel release was tested. Human Tamil review remains open.

`tests/recording_recovery.py` used the actual encoder with synthetic recognition end, stale callback, network error and HTTP interruption. It verified a single draft, stopped tracks, playback availability, byte-identical retry, explicit confirmation and Chrome permission denial with typing recovery. `tests/recording.test.mjs` covers upload checks, delayed permission cleanup, duplicate capture prevention and final chunks on track loss. `tests/recording_api.mjs` checked the local production Next route with an invalid synthetic key and rejected inputs only. No successful live provider call was attempted.

Node 356/356, lint, typecheck, static and production builds, classification 98/100 with zero incorrect routes, both holdout gates, five assistant PDF samples and Chromium 19/19 passed. The first browser run was 18/19 due to a language switch blocked by playback on the diagnostics page. Separating capture from playback locking fixed the regression. Legacy simulated recognition cases in `tests/browser_qa.py`, `tests/step28_browser.py` and `tests/step29_browser.py` explicitly disable MediaRecorder to exercise fallback. The separate Step 28 suite was not rerun. Initial sandbox process and public GET checks failed. Retried with approval. No publication performed.

## Reproduction

With Python browser requirements, Chrome, Node 22 and npm dependencies installed, run from the repository root in PowerShell. WAVs stay under ignored test-results.

```powershell
python -m pip install espeakng-loader==0.2.4 --target test-results/voice/lib
python -X utf8 tests/recording_fixtures.py
$env:CIVICVOICE_STATIC_EXPORT='1'
npm run build
python -X utf8 tests/recording_browser.py english 10
python -X utf8 tests/recording_browser.py tamil 60
python -X utf8 tests/recording_browser.py english 180
python -X utf8 tests/recording_browser.py pauses 49
python -X utf8 tests/recording_browser.py mixed 10
python -X utf8 tests/recording_recovery.py
Remove-Item Env:CIVICVOICE_STATIC_EXPORT
npm run build
node tests/recording_api.mjs
```

## Android acceptance

On an authorized HTTPS deployment open `/assistant/`. For a local USB test with Android platform tools on a trusted computer, start `npm run dev` and run `adb reverse tcp:3000 tcp:3000` in another terminal. Open `http://localhost:3000/assistant/` on the connected Android phone in Chrome. Remove forwarding afterward with `adb reverse --remove tcp:3000`. Local USB testing requires the computer during the test. The Vercel function runs independently once deployed.

Select a language. Leave live text off for the first test. Start and allow the microphone. Speak a fictional first sentence, stay silent for 20 seconds and say a different ending. Check the timer and activity, pause for five seconds, resume and add one final sentence. Stop manually. Play back the entire clip and verify all three sentences. Save a copy if needed. Repeat with browser captions enabled and again with the network disconnected. Check that audio continues even if captions fail. Confirm only after reviewing the words. No complaint should be submitted.
