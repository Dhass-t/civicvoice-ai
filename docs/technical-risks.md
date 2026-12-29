# Technical risks and release gates

All outcomes below are pending. The owner reviews scope if a gate fails.

| Risk | Verification | Recovery |
| --- | --- | --- |
| Tamil recognition fails on names or mixed speech | Test synthetic recordings and consenting speakers across target Android Chrome, iOS Safari and desktop browsers; include silence, noise, denial and network loss | Repeat short fields, show transcript, offer text or assisted use, narrow supported voice devices |
| Tamil readback voice absent | Inspect voices and test real pronunciation and interruption on each device | Explain capability, use text or helper review; static prompts alone cannot satisfy arbitrary petition readback |
| Local Whisper too slow or inaccurate | Measure cold download bytes, startup, memory, transcription time and critical fact errors on a low-memory phone; test WASM and available WebGPU | Keep adapter experimental and preserve baseline flow |
| Incorrect government routing | Source-review all five categories, asset ownership and outside-boundary fixtures | Ask a clarification or use a verified general channel |
| PDF shaping or mobile save failure | Tamil reader checks vowel signs, punctuation, wrapping, embedded fonts, copy/paste, long pages and physical print | Fix typography or select another export engine after a focused shaping proof |
| Lost or exposed local data | Exercise eviction, quota errors, migrations, tab conflicts and deletion; review text rendering and script sources | In-memory recovery, backup export and shared-device mode |
| Unsupported speech output inserted as fact | Test hallucinated or partial recognition and stale asynchronous results | Confirm field revisions and invalidate prior review after edits |
| Free host capacity or terms unsuitable | Review eligibility and transfer quotas before publishing | Distribute static runnable release; require approval for any paid option |
| Five-category scope exceeds month | Deliver guided intake for all five with verified fallback, measure test progress weekly | Defer optional local models, attachment uploads and advanced follow-up |

Browser recognition can use a remote service, browser storage can be evicted, and WebGPU varies by platform. These constraints drive the fallbacks above. [MDN recognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [MDN storage](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), [Transformers.js WebGPU](https://huggingface.co/docs/transformers.js/en/guides/webgpu)
