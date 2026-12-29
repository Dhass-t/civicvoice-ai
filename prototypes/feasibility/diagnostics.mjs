import {
  browserPlayback, browserRecognition, complaintClassifier, samples, whisperTranscription,
} from "./providers.mjs";

const element = (id) => document.getElementById(id);
const show = (id, text) => { element(id).textContent = text; };
const languages = Object.keys(samples);
const recognition = browserRecognition(window);
const playback = browserPlayback(window);
let stopRecognition;
let activeLanguage;

show("recognition", recognition
  ? "Recognition API exposed. Tamil and English each require a microphone test."
  : "Recognition API unavailable.");

function updateRecognitionButtons() {
  for (const language of languages) {
    element(`recognize-${language}`).disabled =
      !recognition || !element("speech-consent").checked || Boolean(stopRecognition);
  }
  element("cancel-recognition").disabled = !stopRecognition;
}

function cancelRecording() {
  if (!stopRecognition) return;
  stopRecognition();
  show(`result-${activeLanguage}`, "Recording cancelled.");
  stopRecognition = null;
  updateRecognitionButtons();
}

element("speech-consent").addEventListener("change", () => {
  if (!element("speech-consent").checked) cancelRecording();
  updateRecognitionButtons();
});
element("cancel-recognition").addEventListener("click", cancelRecording);
updateRecognitionButtons();

for (const language of languages) {
  element(`recognize-${language}`).addEventListener("click", () => {
    const output = `result-${language}`;
    show(output, "Waiting for the browser speech service…");
    try {
      activeLanguage = language;
      stopRecognition = recognition.start(samples[language].locale, (message) => {
        show(output, message);
      }, () => {
        if (["Listening…", "Waiting for the browser speech service…"].includes(element(output).textContent)) {
          show(output, "Recognition ended without a transcript.");
        }
        stopRecognition = null;
        updateRecognitionButtons();
      });
      updateRecognitionButtons();
    } catch (error) {
      show(output, `Could not start recognition: ${error.message}`);
    }
  });
  element(`play-${language}`).addEventListener("click", () => {
    show("playback", "Waiting for playback…");
    playback.play(language, samples[language].text, (message) => show("playback", message));
  });
}

function updateVoices() {
  for (const language of languages) {
    const voices = playback?.voices(language) ?? [];
    const names = voices.map(({ name, lang, localService }) =>
      `${name} (${lang}, ${localService ? "local" : "remote"})`);
    show(`voices-${language}`, `${language === "ta" ? "Tamil" : "English"}: ${names.join(", ") ||
      (playback ? "no voice reported so far" : "synthesis API unavailable")}`);
    element(`play-${language}`).disabled = voices.length === 0;
  }
}

element("stop-playback").disabled = !playback;
element("stop-playback").addEventListener("click", () => {
  playback.stop();
  show("playback", "Playback stopped.");
});
window.speechSynthesis?.addEventListener("voiceschanged", updateVoices);
updateVoices();

show("unicode", element("tamil-sample").textContent === samples.ta.text
  ? "Tamil text matches the expected Unicode string. Inspect glyphs visually."
  : "Tamil text does not match the expected string.");
element("print").addEventListener("click", async () => {
  await document.fonts.ready;
  window.print();
});

element("classify").addEventListener("submit", (event) => {
  event.preventDefault();
  const candidates = complaintClassifier.classify(element("complaint").value);
  show("category", candidates.length === 1 ? `Suggested: ${candidates[0]}. Confirm before use.`
    : candidates.length ? `Clarify which issue to report: ${candidates.join(", ")}.`
      : "No match. Select a category or describe the issue differently.");
});

function probeWorker() {
  return new Promise((resolve) => {
    try {
      const worker = new Worker("./probe-worker.mjs", { type: "module" });
      const finish = (supported) => {
        clearTimeout(timeout);
        worker.terminate();
        resolve(supported);
      };
      const timeout = setTimeout(() => finish(false), 5000);
      worker.onmessage = ({ data }) => finish(data === true);
      worker.onerror = () => finish(false);
    } catch {
      resolve(false);
    }
  });
}

async function probeGpu() {
  try {
    return Boolean(await navigator.gpu?.requestAdapter());
  } catch {
    return false;
  }
}

const wasmReady = await probeWorker();
const OfflineAudio = window.OfflineAudioContext;
let job;

function updateWhisperButtons() {
  element("run-whisper").disabled = !wasmReady || !OfflineAudio || !element("clip").files.length || Boolean(job);
  element("cancel-whisper").disabled = !job;
}

element("clip").addEventListener("change", updateWhisperButtons);
element("run-whisper").addEventListener("click", async () => {
  const current = {};
  job = current;
  updateWhisperButtons();
  const finish = () => {
    job = null;
    updateWhisperButtons();
  };
  try {
    show("whisper-result", "Decoding selected audio…");
    const file = element("clip").files[0];
    const language = element("clip-language").value;
    if (file.size > 10_000_000) throw new Error("Choose a clip smaller than 10 MB.");
    const decoder = new OfflineAudio(1, 1, 16000);
    const decoded = await decoder.decodeAudioData(await file.arrayBuffer());
    if (job !== current) return;
    if (decoded.duration > 30) throw new Error("Choose a clip of 30 seconds or less.");
    const mono = new Float32Array(decoded.length);
    for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
      const source = decoded.getChannelData(channel);
      for (let i = 0; i < mono.length; i += 1) mono[i] += source[i] / decoded.numberOfChannels;
    }
    show("whisper-result", "Loading model assets…");
    current.stop = whisperTranscription.start(mono, language, (message) => show("whisper-result", message), finish);
  } catch (error) {
    if (job !== current) return;
    show("whisper-result", error.message);
    finish();
  }
});
element("cancel-whisper").addEventListener("click", () => {
  job?.stop?.();
  job = null;
  show("whisper-result", "Whisper test cancelled.");
  updateWhisperButtons();
});
updateWhisperButtons();

const runtimeSummary = `Worker WebAssembly: ${wasmReady ? "executed" : "unavailable"}. Audio decoding API: ${OfflineAudio ? "available" : "unavailable"}.`;
show("runtime", runtimeSummary);
show("runtime", `${runtimeSummary} WebGPU adapter: ${await probeGpu() ? "available" : "unavailable"}.`);
