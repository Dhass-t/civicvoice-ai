import assert from "node:assert/strict";
import test from "node:test";
import { browserPlayback, browserRecognition, complaintClassifier } from "./providers.mjs";

for (const [example, expected] of [
  ["குடிநீர் வரவில்லை", ["Drinking water"]],
  ["STREET   LIGHT is out", ["Streetlights"]],
  ["அங்கே road damage உள்ளது", ["Road maintenance"]],
  ["குப்பை எடுக்கவில்லை", ["Garbage collection"]],
  ["வடிகால் அடைப்பு", ["Drainage"]],
  ["Garbage is blocking the drain", ["Garbage collection", "Drainage"]],
  ["Bus is late", []],
  ["", []],
]) {
  test(`classifies ${JSON.stringify(example)}`, () => {
    assert.deepEqual(complaintClassifier.classify(example), expected);
  });
}

test("recognition reports missing API and forwards locale, transcript and errors", () => {
  assert.equal(browserRecognition({}), null);
  let session;
  class Recognition {
    constructor() { session = this; }
    start() {}
    abort() { this.aborted = true; }
  }
  const provider = browserRecognition({ webkitSpeechRecognition: Recognition });
  for (const locale of ["ta-IN", "en-IN"]) {
    const updates = [];
    const cancel = provider.start(locale, (message) => updates.push(message), () => {});
    assert.equal(session.lang, locale);
    session.onresult({ resultIndex: 0, results: [[{ transcript: "sample" }]] });
    session.onerror({ error: "not-allowed" });
    assert.deepEqual(updates, ["sample", "Recognition error: not-allowed"]);
    cancel();
    assert.equal(session.aborted, true);
    assert.equal(session.onresult, null);
  }
});

test("playback uses a matching voice and prefers a local voice", () => {
  assert.equal(browserPlayback({}), null);
  const english = { lang: "en-US", localService: true };
  const tamil = { lang: "ta-IN", localService: true };
  let utterance;
  const provider = browserPlayback({
    SpeechSynthesisUtterance: class {},
    speechSynthesis: {
      getVoices: () => [english, { lang: "ta-IN", localService: false }, tamil],
      speak(value) { utterance = value; },
      cancel() {},
    },
  });
  assert.deepEqual(provider.voices("en"), [english]);
  provider.play("ta", "வணக்கம்", () => {});
  assert.equal(utterance.voice, tamil);
  assert.equal(utterance.lang, "ta-IN");
  provider.stop();
  assert.equal(utterance.onend, null);
});
