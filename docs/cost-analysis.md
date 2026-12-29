# Cost and option comparison

Reviewed 2026-12-29. The proposed baseline has zero application API spend and uses a free static host within its terms and limits. Device, internet, electricity and printing costs remain real. Free services can change or pause. A runnable static release provides a fallback if hosting becomes unavailable.

| Option | Cost and download implications | Tamil, privacy and mobile implications | Decision |
| --- | --- | --- | --- |
| Next.js, TypeScript, Tailwind | Open-source tooling; application bundle size measured at build | Unicode text; modern browser requirements; easy single-project maintenance | Select static export |
| IndexedDB | No service bill or model download | Local drafts; browser eviction and shared-device access require handling | Select optional persistence |
| Supabase Free | 500 MB database, two active free projects; low activity can cause pausing | Tamil text storage supported by application design; remote citizen data requires authentication and row-level policies | Defer until cross-device need is validated |
| Browser recognition | No paid API key controlled by app; no app-managed weights | Tamil and network behaviour depend on browser service; audio may leave device | Conditional default after consent and tests |
| SpeechSynthesis | No app-managed model download; platform voices may require installation | Tamil voice availability and local versus remote processing vary | Capability-check and test |
| Transformers.js and Whisper | Local compute; ONNX weights plus runtime/tokenizer downloads | Multilingual candidate; mobile RAM, heat, battery and recognition quality unmeasured | Optional spike |
| Local intent rules | Small application data, no learned weights | Limited colloquial and mixed-language coverage; user confirms category | Select |
| Embedding classifier | Additional tokenizer and weights, exact bytes depend on chosen model | Tamil quality and threshold calibration require held-out data | Defer |
| Templates and JSON directory | Small versioned text assets | Predictable Tamil phrasing, facts preserved, directory needs human maintenance | Select |
| HTML print export | Font assets and browser printing | Tamil shaping available through browser layout; export behaviour needs device tests | Select with export gate |

Whisper tiny has 39 million parameters and base has 74 million. At one byte per parameter, rough weight-only scales are 39 MB and 74 MB. These are planning estimates, not download measurements. Export graphs, encoder/decoder duplication, mixed precision, tokenizer and runtime increase actual transfer and memory. Inventory only the required artifacts for a pinned ONNX revision before choosing a model. Larger Whisper models are outside the initial phone budget. [Whisper model table](https://github.com/openai/whisper), [ONNX tiny artifacts](https://huggingface.co/onnx-community/whisper-tiny/tree/main/onnx)

Supabase's free capacity and pausing make it an optional future service. Introducing it requires private storage, per-user authorization, deletion and recovery tests. [Supabase free database limits](https://supabase.com/kb/faqs/platform/database-only-cost), [project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)

Vercel Hobby is intended for personal, non-commercial use. Confirm eligibility before deployment. Its published included fast data transfer is 100 GB and CDN requests are one million; quotas can pause service. Avoid paid upgrades, custom domains and server inference in the MVP. Track bundle and font transfer against these quotas. Model downloads need their own hosting and bandwidth evaluation. [Vercel pricing](https://vercel.com/pricing), [Hobby limits](https://vercel.com/docs/plans/hobby)

An illustrative 2 MB cold app load multiplied by 10,000 visits is approximately 20 GB of transfer. This is an arithmetic scenario, not a measured bundle or traffic forecast. Capture actual compressed transfer, model cache misses and host usage before release.
