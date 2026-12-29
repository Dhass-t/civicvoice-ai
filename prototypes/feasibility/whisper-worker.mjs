const model = "onnx-community/whisper-tiny";

self.onmessage = async ({ data: { samples, language } }) => {
  try {
    const { env, pipeline } = await import(
      "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1"
    );
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    const transcribe = await pipeline("automatic-speech-recognition", model, {
      revision: "ff41770",
      device: "wasm",
      dtype: "q8",
      progress_callback(event) {
        if (event.status === "progress") {
          self.postMessage({ message: `Loading ${event.file}: ${Math.round(event.progress)}%` });
        }
      },
    });
    self.postMessage({ message: "Transcribing on this device…" });
    const result = await transcribe(samples, { language, task: "transcribe" });
    self.postMessage({ message: result.text.trim() || "No transcript returned.", done: true });
  } catch (error) {
    self.postMessage({ message: `Whisper error: ${error.message}`, done: true });
  }
};
