import type { Language } from "./draft";

interface Recognition {
  lang: string;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionBrowser = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export type RecognitionEvent =
  | { type: "recording" }
  | { type: "result"; text: string }
  | { type: "error"; reason: "denied" | "noSpeech" | "failed" | "languageUnavailable" };

export function recognitionProvider(browser: RecognitionBrowser = window as Window & RecognitionBrowser) {
  const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  if (!Constructor) return null;

  return {
    start(language: Language, notify: (event: RecognitionEvent) => void, timeoutMs = 45000) {
      const recognition = new Constructor();
      recognition.lang = language;
      recognition.interimResults = false;
      let closed = false;
      let stopping = false;

      function close() {
        closed = true;
        clearTimeout(timer);
        recognition.onstart = recognition.onresult = recognition.onerror = recognition.onend = null;
      }

      function abort() {
        if (closed) return;
        close();
        try { recognition.abort(); } catch { /* The browser may have ended the session. */ }
      }

      function finish(event: RecognitionEvent) {
        if (closed) return;
        close();
        notify(event);
      }

      recognition.onstart = () => {
        if (!closed && !stopping) notify({ type: "recording" });
      };
      recognition.onresult = ({ results }) => {
        const text = Array.from(results, (result) => result[0]?.transcript.trim()).filter(Boolean).join(" ");
        finish(text ? { type: "result", text } : { type: "error", reason: "noSpeech" });
      };
      recognition.onerror = ({ error }) => {
        const reason = ["not-allowed", "service-not-allowed"].includes(error) ? "denied"
          : error === "no-speech" ? "noSpeech"
          : error === "language-not-supported" ? "languageUnavailable"
          : "failed";
        finish({ type: "error", reason });
      };
      recognition.onend = () => finish({ type: "error", reason: "noSpeech" });
      const timer = setTimeout(() => {
        abort();
        notify({ type: "error", reason: "failed" });
      }, timeoutMs);

      try {
        recognition.start();
      } catch (error) {
        abort();
        throw error;
      }

      return {
        stop() {
          if (closed || stopping) return;
          stopping = true;
          try {
            recognition.stop();
          } catch {
            abort();
            notify({ type: "error", reason: "failed" });
          }
        },
        cancel: abort,
      };
    },
  };
}

type PlaybackBrowser = {
  speechSynthesis?: SpeechSynthesis;
  SpeechSynthesisUtterance?: typeof SpeechSynthesisUtterance;
};

export type PlaybackEvent = "playing" | "finished" | "failed";

export function playbackProvider(browser: PlaybackBrowser) {
  const engine = browser.speechSynthesis;
  const Utterance = browser.SpeechSynthesisUtterance;
  if (!engine || !Utterance) return null;

  return {
    voice(language: Language) {
      const base = language.split("-")[0];
      const matches = engine.getVoices().filter((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === base);
      const exact = (voice: SpeechSynthesisVoice) => voice.lang.toLowerCase().replace("_", "-") === language.toLowerCase();
      return matches.find((voice) => voice.localService && exact(voice))
        ?? matches.find((voice) => voice.localService)
        ?? matches.find(exact)
        ?? matches[0];
    },
    onVoicesChanged(callback: () => void) {
      engine.addEventListener("voiceschanged", callback);
      return () => engine.removeEventListener("voiceschanged", callback);
    },
    play(text: string, voice: SpeechSynthesisVoice, notify: (event: PlaybackEvent) => void) {
      const utterance = new Utterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      let closed = false;
      const timer = setTimeout(() => {
        stop();
        notify("failed");
      }, 90000);

      function close() {
        if (closed) return false;
        closed = true;
        clearTimeout(timer);
        utterance.onstart = utterance.onend = utterance.onerror = null;
        return true;
      }

      const stop = () => {
        if (close()) engine.cancel();
      };

      utterance.onstart = () => { if (!closed) notify("playing"); };
      utterance.onend = () => { if (close()) notify("finished"); };
      utterance.onerror = () => { if (close()) notify("failed"); };

      try {
        engine.speak(utterance);
      } catch (error) {
        stop();
        throw error;
      }
      return stop;
    },
  };
}
