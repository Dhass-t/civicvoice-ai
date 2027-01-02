import type { Language } from "./draft";

// A single owner per tab. Paused playback also owns the audio channel.
let occupied = false;
export function claimAudio() {
  if (occupied) throw new Error("Speech already active");
  occupied = true;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    occupied = false;
  };
}

export interface Recognition {
  continuous?: boolean;
  lang: string;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & {isFinal?: boolean}> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(track?: MediaStreamTrack): void;
  stop(): void;
  abort(): void;
}

export type RecognitionBrowser = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export type RecognitionEvent =
  | { type: "recording" }
  | { type: "result"; text: string }
  | { type: "error"; partial?: string; reason: "denied" | "network" | "noMicrophone" | "noSpeech" | "failed" | "languageUnavailable" };

export function recognitionProvider(browser: RecognitionBrowser = window as Window & RecognitionBrowser) {
  const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  if (!Constructor) return null;

  return {
    start(language: Language, notify: (event: RecognitionEvent) => void, timeoutMs = 45000, interim?: (text:string)=>void, dictation = false) {
      const recognition = new Constructor();
      const continuous = dictation && "continuous" in recognition;
      if (continuous) recognition.continuous = true;
      let previous = "", current = "";
      let retry: ReturnType<typeof setTimeout> | undefined;
      let silentEnds = 0;
      const transcript = () => [previous,current].filter(Boolean).join(" ");
      recognition.lang = language;
      recognition.interimResults = Boolean(interim);
      const release = claimAudio();
      let closed = false;
      let stopping = false;

      function close() {
        closed = true;
        clearTimeout(timer);
        clearTimeout(retry);
        release();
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
        notify(event.type === "error" && transcript() ? {...event,partial:transcript()} : event);
      }

      recognition.onstart = () => {
        if (!closed && !stopping) notify({ type: "recording" });
      };
      recognition.onresult = ({ results }) => {
        if (closed) return;
        if (continuous) {
          // Each event replaces the browser's cumulative list for this session.
          const parts = Array.from(results);
          current = parts.filter(r => r.isFinal !== false).map(r => r[0]?.transcript.trim()).filter(Boolean).join(" ");
          interim?.([previous,...parts.map(r => r[0]?.transcript.trim())].filter(Boolean).join(" "));
          return;
        }
        if (Array.from(results).some(result => result.isFinal === false)) {
          interim?.(Array.from(results,r=>r[0]?.transcript.trim()).filter(Boolean).join(" "));
          return;
        }
        const text = Array.from(results, (result) => result[0]?.transcript.trim()).filter(Boolean).join(" ");
        if (closed) return;
        // End capture before a command can trigger spoken feedback.
        abort();
        notify(text ? { type: "result", text } : { type: "error", reason: "noSpeech" });
      };
      recognition.onerror = ({ error }) => {
        if (continuous && error === "no-speech") return; // end handles pauses
        const reason = ["not-allowed", "service-not-allowed"].includes(error) ? "denied"
          : error === "network" ? "network"
          : error === "audio-capture" ? "noMicrophone"
          : error === "no-speech" ? "noSpeech"
          : error === "language-not-supported" ? "languageUnavailable"
          : "failed";
        finish({ type: "error", reason });
      };
      function complete() {
        const text = transcript();
        finish(text ? {type:"result",text} : {type:"error",reason:"noSpeech"});
      }
      recognition.onend = () => {
        if (closed || retry) return;
        if (!continuous || stopping) return complete();
        silentEnds = current ? 0 : silentEnds + 1;
        if (silentEnds >= 3) return complete();
        previous = transcript();
        current = "";
        retry = setTimeout(() => {
          retry = undefined;
          if (closed || stopping) return;
          try { recognition.start(); } catch { finish({type:"error",reason:"failed"}); }
        }, 200);
      };
      function timeout() {
        if (closed) return;
        const text = transcript();
        abort();
        notify(text ? {type:"result",text} : { type: "error", reason: "failed" });
      }
      let timer = setTimeout(timeout, timeoutMs);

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
          if (retry) return complete();
          if (continuous) {
            clearTimeout(timer);
            timer = setTimeout(timeout, 3000);
          }
          try {
            recognition.stop();
          } catch {
            timeout();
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

export type PlaybackEvent = "playing" | "paused" | "finished" | "failed";

function speechChunks(text: string, locale: string) {
  const limit = 200;
  const chunks: string[] = [];
  let chunk = "";
  function append(part: string) {
    if (chunk.length + part.length > limit && chunk) {
      chunks.push(chunk);
      chunk = "";
    }
    chunk += part;
  }
  for (const part of text.match(/\S+|\s+/gu) ?? []) {
    if (part.length <= limit) append(part);
    else for (const { segment } of new Intl.Segmenter(locale).segment(part)) append(segment);
  }
  if (chunk) chunks.push(chunk);
  return chunks.filter(part => part.trim());
}

export function playRecording(url: string, rate: number, notify: (event: PlaybackEvent) => void) {
  const audio = new Audio(url);
  audio.playbackRate = rate;
  const release = claimAudio();
  let closed = false;
  function stop() {
    if (closed) return;
    closed = true;
    audio.onplaying = audio.onerror = audio.onended = null;
    audio.pause();
    release();
  }
  function fail() {
    if (closed) return;
    stop();
    notify("failed");
  }
  audio.onerror = fail;
  audio.onplaying = () => notify("playing");
  audio.onended = () => { stop(); notify("finished"); };
  const resume = () => { if (!closed) void audio.play().catch(fail); };
  resume();
  return Object.assign(stop, {
    pause() { if (!closed) { audio.pause(); notify("paused"); } },
    resume,
  });
}

export function playbackProvider(browser: PlaybackBrowser) {
  const engine = browser.speechSynthesis;
  const Utterance = browser.SpeechSynthesisUtterance;
  if (!engine || !Utterance) return null;

  return {
    voice(language: Language, localOnly = false) {
      const base = language.split("-")[0];
      const matches = engine.getVoices().filter((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === base &&
        (!localOnly || voice.localService));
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
    play(text: string, voice: SpeechSynthesisVoice, notify: (event: PlaybackEvent) => void, rate = 1) {
      const chunks = speechChunks(text, voice.lang.replace("_", "-"));
      const release = claimAudio();
      let paused = false;
      let index = 0;
      let closed = false;
      let cleanup = () => {};
      const stop = () => {
        if (closed) return;
        closed = true;
        cleanup();
        release();
        engine.cancel();
      };
      function speakNext(resuming = false) {
        try { startChunk(resuming); }
        catch {
          if (!closed) {
            stop();
            notify("failed");
          }
        }
      }
      const startChunk = (resuming: boolean) => {
        const utterance = new Utterance(chunks[index]);
        utterance.voice = voice;
        utterance.rate = rate;
        utterance.lang = voice.lang;
        let active = true;
        const timer = setTimeout(() => fail(), 90000);
        cleanup = () => {
          active = false;
          clearTimeout(timer);
          utterance.onstart = utterance.onend = utterance.onerror = null;
        };
        function fail() {
          if (!active) return;
          stop();
          notify("failed");
        }
        utterance.onstart = () => { if (active && (index === 0 || resuming)) notify("playing"); };
        utterance.onend = () => {
          if (!active) return;
          cleanup();
          index++;
          if (index < chunks.length) speakNext();
          else {
            closed = true;
            release();
            notify("finished");
          }
        };
        utterance.onerror = fail;
        engine.speak(utterance);
      };
      if (chunks.length) speakNext();
      else { closed = true; release(); notify("finished"); }
      // Some mobile engines treat pause as cancel. Resume repeats the interrupted chunk.
      return Object.assign(stop, {
        pause() {
          if (paused || closed) return;
          paused = true;
          cleanup();
          engine.cancel();
          notify("paused");
        },
        resume() {
          if (!paused || closed) return;
          paused = false;
          speakNext(true);
        },
      });
    },
  };
}
