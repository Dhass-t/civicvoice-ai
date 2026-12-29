/** @typedef {{start(language: string, update: (message: string) => void, ended: () => void): () => void}} RecognitionProvider */
/** @typedef {{voices(language: string): SpeechSynthesisVoice[], play(language: string, text: string, update: (message: string) => void): void, stop(): void}} PlaybackProvider */
/** @typedef {{classify(text: string): string[]}} ClassifierProvider */
/** @typedef {{start(samples: Float32Array, language: string, update: (message: string) => void, ended: () => void): () => void}} TranscriptionProvider */

export const samples = {
  ta: { locale: "ta-IN", text: "அண்ணா நகரில் தெருவிளக்கு எரியவில்லை." },
  en: { locale: "en-IN", text: "The streetlight in Anna Nagar is out." },
};

/** @returns {RecognitionProvider | null} */
export function browserRecognition(browser) {
  const Recognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  if (!Recognition) return null;
  return {
    start(language, update, ended) {
      const session = new Recognition();
      session.lang = language;
      session.continuous = false;
      session.interimResults = false;
      session.onstart = () => update("Listening…");
      session.onresult = ({ results, resultIndex }) => update(results[resultIndex][0].transcript);
      session.onnomatch = () => update("No matching result.");
      session.onerror = ({ error }) => update(`Recognition error: ${error}`);
      session.onend = ended;
      session.start();
      return () => {
        session.onresult = session.onerror = session.onend = session.onstart = session.onnomatch = null;
        session.abort();
      };
    },
  };
}

/** @returns {PlaybackProvider | null} */
export function browserPlayback(browser) {
  const synthesis = browser.speechSynthesis;
  if (!synthesis || !browser.SpeechSynthesisUtterance) return null;
  let active;
  const provider = {
    voices(language) {
      return synthesis.getVoices().filter(({ lang }) => lang.toLowerCase().split(/[-_]/)[0] === language);
    },
    play(language, text, update) {
      provider.stop();
      const voices = provider.voices(language);
      const voice = voices.find(({ localService }) => localService) ?? voices[0];
      if (!voice) {
        update("No matching voice exposed.");
        return;
      }
      const utterance = new browser.SpeechSynthesisUtterance(text);
      active = utterance;
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.onstart = () => update(`Playing ${voice.name}…`);
      utterance.onend = () => update("Browser reported playback ended. Confirm that you heard it.");
      utterance.onerror = ({ error }) => update(`Playback error: ${error}`);
      synthesis.speak(utterance);
    },
    stop() {
      if (active) active.onstart = active.onend = active.onerror = null;
      active = null;
      synthesis.cancel();
    },
  };
  return provider;
}

const rules = {
  "Drinking water": [/\b(?:drinking water|water supply|tap water)\b/u, /குடிநீர்/u],
  Streetlights: [/\bstreet\s*lights?\b/u, /தெரு\s*விளக்கு/u],
  "Road maintenance": [/\b(?:potholes?|road damage)\b/u, /சாலை\s*பள்ளம்/u],
  "Garbage collection": [/\b(?:garbage|rubbish)\b/u, /குப்பை/u],
  Drainage: [/\b(?:drainage|drains?|sewage)\b/u, /வடிகால்|கழிவுநீர்/u],
};

/** @type {ClassifierProvider} */
export const complaintClassifier = {
  classify(text) {
    const normalized = text.normalize("NFC").toLowerCase().replace(/\s+/gu, " ");
    return Object.entries(rules)
      .filter(([, patterns]) => patterns.some((pattern) => pattern.test(normalized)))
      .map(([category]) => category);
  },
};

/** @type {TranscriptionProvider} */
export const whisperTranscription = {
  start(samples, language, update, ended) {
    const worker = new Worker(new URL("./whisper-worker.mjs", import.meta.url), { type: "module" });
    const stop = () => worker.terminate();
    worker.onmessage = ({ data }) => {
      update(data.message);
      if (data.done) {
        stop();
        ended();
      }
    };
    worker.onerror = () => {
      stop();
      update("Worker could not load or stopped unexpectedly.");
      ended();
    };
    worker.postMessage({ samples, language }, [samples.buffer]);
    return stop;
  },
};
