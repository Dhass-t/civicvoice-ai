# Technical feasibility report

Run the [standalone diagnostics](../prototypes/feasibility/index.html) with `python prototypes/feasibility/serve.py`, then open `http://127.0.0.1:8000/`. The loopback server supplies the correct JavaScript module MIME type on Windows. The baseline requires no package installation, API key or model download.

## Checks on 2026-12-29

Windows desktop, Node.js 22.14.0, Chrome 159.0.8154.113 and Edge 159.0.4402.78 headless. Ten automated provider and classifier tests passed with `node prototypes/feasibility/providers.test.mjs`. JavaScript syntax checks passed. Both browser tests verified page-initiated resources remained on loopback before optional interactions.

| Capability | Observed result | Manual or remaining check |
| --- | --- | --- |
| Tamil recognition | Both browsers exposed the shared recognition API. A mock verified the adapter sets `ta-IN` and forwards transcript and error events. | Grant microphone permission and say the Tamil sample. Compare the locality and issue with the transcript. |
| English recognition | Same API detection. A separate mock call verified `en-IN`. | Say the English sample separately. Record the transcript, denied permission and network failure behaviour. |
| Tamil voice availability | Chrome enumerated no Tamil voice. Edge enumerated eight remote Tamil voices, including two for India. | Recheck on target phones and after any OS Tamil voice installation. |
| English voice availability | Both browsers enumerated three local US English voices. Edge also exposed remote Indian English voices, which Chrome did not report. | Check matching voices on each target phone. |
| Playback | Both browsers emitted an English playback completion event after a simulated user gesture. Chrome first returned `not-allowed` without that gesture. Edge emitted a Tamil playback start event for the remote Pallavi voice, with no completion event during the four-second observation window. | Hear each available language and verify pronunciation, intelligibility and Stop on real speakers. |
| Tamil Unicode | DOM text matched the reference Tamil string in both browsers. | A fluent reader should verify glyph shaping and vowel signs on target devices. |
| Print-to-PDF | Both browsers produced a single page with embedded Nirmala UI regular and bold fonts via DevTools. pypdf identified Tamil text but returned some vowel signs in visual order, so the exact logical string comparison failed. | Compare screen, PDF preview, copy/paste and a physical print. Treat extraction as a separate release gate from glyph appearance. |
| Browser-side Whisper | Both browsers executed a minimal WebAssembly module in a worker, exposed audio decoding and returned a WebGPU adapter. No model was fetched and inference was not run. | On a target Android phone, opt in with a short fictional clip and measure asset transfer, elapsed time and transcript accuracy for Tamil and English. |
| Local classification | All eight synthetic cases passed, including the five categories, mixed language, ambiguity, unknown and empty text. Both browser forms suggested Streetlights for the Tamil specimen. | Evaluate separately on held-out phrasing before choosing rules or making accuracy claims. |

The prototype's experimental Whisper path runs in a worker using Transformers.js 3.8.1, a q8 multilingual tiny model and WASM. A file selection alone starts no network request. The download click first validates and decodes the clip, then starts the worker. Published graph sizes total about 40.8 MB (10.1 MB encoder plus 30.7 MB merged decoder), before runtime and tokenizer files. This is a source-based size estimate. The download and inference path has not been executed. [ONNX artifact sizes](https://huggingface.co/onnx-community/whisper-tiny/tree/main/onnx), [Transformers.js runtime choices](https://huggingface.co/docs/transformers.js/en/guides/webgpu)

## Production recommendation

Use a text-first baseline with optional browser speech, explicit consent and separate Tamil and English device acceptance checks. Browser recognition can use a remote service. Probe language-matched readback voices at runtime and keep accessible text and helper-assisted review available. The observed Tamil voice gap blocks a general claim of zero-typing spoken review. [SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [SpeechSynthesisVoice.localService](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService)

Keep local rules as suggestions that the resident confirms. Compare an embedding classifier only if held-out examples expose recurring misses. Continue with semantic HTML and print CSS for the paper path while testing a self-hosted Tamil font for portability and checking logical text order in PDFs. Offer the HTML text view alongside the print output. Gate direct PDF libraries on proof that they preserve Tamil shaping and text extraction.

Retain Whisper as an opt-in alternative pending real-device results. CPU WASM offers a candidate path without requiring GPU support. The observed WebGPU adapter gives a comparison target, with no measured speed or accuracy advantage yet. [Transformers.js WebGPU guide](https://huggingface.co/docs/transformers.js/en/guides/webgpu)
