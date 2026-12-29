# Architecture

Use one Next.js App Router project with static export, strict TypeScript and Tailwind CSS. Keep browser APIs inside client components and load speech adapters only when requested. Use pure functions for classification, directory lookup and template rendering. Runtime schema validation covers persisted and imported data. A backend is unnecessary for the initial local-data workflow.

Next.js static export supports a portable static build but excludes request-dependent server features. Pin compatible Next.js, React, TypeScript and Tailwind versions at implementation after checking their requirements. Tailwind's current browser baseline must be checked against the test phones. [Next.js static export](https://nextjs.org/docs/app/guides/static-exports), [Tailwind compatibility](https://tailwindcss.com/docs/compatibility)

```mermaid
flowchart TD
  Host[Static host] --> UI[Next.js client interface]
  UI --> Flow[Guided conversation and confirmation]
  Flow --> Speech[Speech adapters]
  Speech --> Browser[Browser recognition service with consent]
  Speech --> Local[Optional local Whisper worker]
  Flow --> Rules[Local intent rules]
  Rules --> Directory[Versioned verified JSON directory]
  Flow --> Templates[Deterministic Tamil and English templates]
  Templates --> Print[HTML print view and Save as PDF]
  Flow --> Store[Optional IndexedDB draft store]
  Flow --> Handoff[Official channel instructions or simulation]
```

Recognition defaults to capability detection and explicit choice. Browser recognition may send audio to a browser vendor's service, so explain this before microphone use. An unavailable or failing recognizer offers retry, text or assisted use. On-device recognition APIs remain capability-dependent. Tamil availability must be verified on each supported platform. [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)

SpeechSynthesis uses installed or provided voices discovered with getVoices and voiceschanged. Match Tamil language tags and test intelligibility. Check localService before claiming local processing. Missing Tamil voice blocks a verified independent spoken-review claim. Static recorded prompts can help navigation but cannot read arbitrary citizen facts. [MDN voices](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices)

Transformers.js is an optional experimental speech adapter in a worker, using multilingual Whisper tiny first. WASM is a CPU route and WebGPU is capability-dependent. Quantized weights reduce downloads but do not establish Tamil accuracy. Never download weights automatically. Pin a reviewed revision and show total bytes, progress and cancellation before opt-in. Release this adapter only after device and Tamil evaluation. [Transformers.js](https://huggingface.co/docs/transformers.js/en/index), [WebGPU](https://huggingface.co/docs/transformers.js/en/guides/webgpu), [Whisper](https://github.com/openai/whisper)

Use local Unicode-normalized Tamil and English keyword/phrase rules to suggest category candidates. Preserve original text. Multiple matches or no match produce a clarification question. Citizen selection confirms category. Location and asset ownership determine routing independently of intent. A local embedding classifier adds model size and evaluation work, so defer it until observed rule failures justify it.

Print a semantic HTML petition using self-hosted Noto Sans Tamil, English fallback, print CSS and browser shaping. Wait for fonts.ready before printing. Verify generated PDF font embedding, selectable text, pagination and physical output on target browsers. Save-as-PDF availability varies by platform. This is the initial export approach, with direct PDF download conditional on the print spike. Avoid canvas screenshots and untested PDF libraries that merely accept Unicode without proving shaping. [Noto Tamil fonts and license](https://github.com/notofonts/tamil)

## Module contracts

These are design contracts for later implementation. Domain types are defined in [data-model.md](data-model.md). Every async result has a typed error and cancellation support. No adapter silently changes processing location.

```ts
type Outcome<T> =
  | { ok: true; value: T }
  | { ok: false; code: string; retryable: boolean };

interface SpeechRecognizer {
  capabilities(): Promise<{
    languages: string[];
    processing: "device" | "vendor-service" | "unknown";
  }>;
  recognize(language: string, signal: AbortSignal):
    Promise<Outcome<{ text: string; final: boolean }>>;
  stop(): void;
}

interface Classifier {
  classify(text: string, language: string):
    Outcome<{ candidates: string[]; matchedRules: string[]; needsConfirmation: boolean }>;
}

interface PetitionGenerator {
  generate(confirmed: ConfirmedComplaint, route: VerifiedRoute):
    Outcome<PetitionDocument>;
}

interface SubmissionAdapter {
  prepare(petition: PetitionDocument, route: VerifiedRoute):
    Outcome<SubmissionPlan>;
  simulate(plan: SubmissionPlan, confirmedRevision: number, attemptId: string):
    Promise<Outcome<SimulatedReceipt>>;
}
```

Validate maximum input lengths, directory status and current complaint revision at boundaries. Treat partial speech as provisional. A stale result cannot overwrite a newer correction. Preserve raw facts in templates, escape user text and prohibit arbitrary HTML.

## Decisions and alternatives

| Decision | Selected approach and consequence | Alternative deferred |
| --- | --- | --- |
| AD-01 | Static Next.js and local data minimize operations and recurring cost | Server routes and microservices add deployment and data custody work |
| AD-02 | Browser speech after consent, with explicit capability fallback | Mandatory Whisper downloads would exclude weak devices before evaluation |
| AD-03 | Rules plus confirmation and sourced routing are auditable | Local LLM classification and petition prose require heavier downloads and factual evaluation |
| AD-04 | IndexedDB with optional save and export keeps account setup out of intake | Supabase sync adds authentication, access policies and free-tier availability dependencies |
| AD-05 | HTML printing uses browser text layout | Server Chromium PDF adds hosting resources; direct PDF libraries need a Tamil shaping proof |
| AD-06 | Verified channel handoff and simulation keep submission provenance explicit | Automatic email and portal automation need separate authorization and delivery integration |
