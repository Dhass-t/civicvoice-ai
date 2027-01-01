import assert from "node:assert/strict";
import test from "node:test";
import { commandFor, spokenChoice, promptUrl } from "../src/lib/voice.ts";
import { extract } from "../src/lib/draft.ts";
import { playbackProvider, recognitionProvider } from "../src/lib/speech.ts";

function microphone() {
  let current;
  const Mock = class {
    constructor() { current = this; }
    start() { this.started = true; }
    stop() { this.stopped = true; }
    abort() { this.aborted = true; }
  };
  return {
    provider: recognitionProvider({ webkitSpeechRecognition: Mock }),
    current: () => current,
  };
}

test("dictation resumes after a pause and accepts final corrections during stop", async () => {
  let mic, starts=0;
  class Mock {
    continuous=false;
    start(){mic=this; starts++;}
    stop(){}
    abort(){}
  }
  const events=[];
  const session=recognitionProvider({SpeechRecognition:Mock}).start("ta-IN",e=>events.push(e),5000,()=>{},true);
  const hear=(transcript,isFinal=true)=>mic.onresult({results:[Object.assign([{transcript}],{isFinal})]});
  hear("மாதிரி தெரு");
  mic.onend();
  await new Promise(resolve=>setTimeout(resolve,300));
  assert.equal(starts,2);
  hear("wrong",false);
  session.stop();
  hear("விளக்கு இல்லை");
  mic.onend();
  assert.deepEqual(events,[{type:"result",text:"மாதிரி தெரு விளக்கு இல்லை"}]);
});

test("a network failure retains only finalized dictation",()=>{
  let mic;
  class Mock { continuous=false; start(){mic=this;} }
  const events=[];
  recognitionProvider({SpeechRecognition:Mock}).start("en-IN",e=>events.push(e),5000,()=>{},true);
  mic.onresult({results:[Object.assign([{transcript:"Road"}],{isFinal:true}),Object.assign([{transcript:"wrong"}],{isFinal:false})]});
  mic.onerror({error:"network"});
  assert.deepEqual(events,[{type:"error",reason:"network",partial:"Road"}]);
});

function speaker(voices) {
  let latest;
  let cancellations = 0;
  const engine = new EventTarget();
  engine.getVoices = () => voices;
  engine.speak = (message) => { latest = message; };
  engine.cancel = () => { cancellations++; };
  return {
    engine,
    latest: () => latest,
    cancellations: () => cancellations,
    provider: playbackProvider({
      speechSynthesis: engine,
      SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    }),
  };
}

test("commands are exact, repeatable and never infer submission", () => {
  for (const [input, action] of [
    ["ஆம்", "yes"], ["இல்லை", "no"], ["மீண்டும் சொல்லுங்கள்", "repeat"], ["திருத்த வேண்டும்", "correct"],
    ["தொடரவும்", "next"], ["நிறுத்து", "stop"], ["பின்னால் செல்லவும்", "back"],
    ["Yes.", "yes"], ["GO BACK", "back"], ["repeat", "repeat"], ["skip", "skip"],
  ]) {
    assert.equal(commandFor(input), action);
    assert.equal(commandFor(input), action);
  }
  for (const text of ["yes yes", "no problem", "submit", "approve", "ஆம் இல்லை", "continue with submission"]) {
    assert.equal(commandFor(text), undefined);
  }
  assert.equal(spokenChoice("இரண்டு", ["a", "b"]), 1);
  assert.equal(spokenChoice("2 or 3", ["a", "b"]), -1);
});

test("five Tamil acceptance transcripts require real location clarification", () => {
  for (const [text, category] of [
    ["எங்கள் பகுதியில் கடந்த பத்து நாட்களாக தெருவிளக்கு எரியவில்லை.", "lights"],
    ["எங்கள் தெருவில் குடிநீர் வரவில்லை.", "water"],
    ["எங்கள் வீட்டின் அருகில் குப்பைகள் அகற்றப்படவில்லை.", "garbage"],
    ["சாலையில் பெரிய பள்ளம் உள்ளது.", "roads"],
    ["கழிவுநீர் கால்வாயில் அடைப்பு ஏற்பட்டுள்ளது.", "drainage"],
  ]) {
    assert.equal(extract(text).category, category);
    assert.equal(extract(text).location, "");
  }
});

test("missing Tamil voices cannot fall through to English or invented recordings", () => {
  assert.equal(speaker([{lang: "en-IN", localService: true}]).provider.voice("ta-IN"), undefined);
  assert.equal(promptUrl("ta-IN"), undefined);
  assert.equal(promptUrl("en-IN", "location"), undefined);
});

test("network, no-speech, missing hardware and denied permission release capture", () => {
  for (const [error, reason] of [["network","network"], ["no-speech","noSpeech"], ["audio-capture","noMicrophone"], ["not-allowed","denied"]]) {
    const mic = microphone();
    const events = [];
    mic.provider.start("ta-IN", e => events.push(e));
    const late = mic.current().onresult;
    mic.current().onerror({error});
    late({results:[[{transcript:"yes"}]]});
    assert.deepEqual(events, [{ type:"error", reason }]);
  }
});

test("recording excludes playback and paused audio blocks capture until released", () => {
  const voice = { lang:"ta-IN", localService:true };
  const speech = speaker([voice]);
  const mic = microphone();
  const recording = mic.provider.start("ta-IN", () => {});
  assert.throws(() => speech.provider.play("மாதிரி", voice, () => {}), /already active/);
  recording.cancel();
  const events = [];
  const control = speech.provider.play("மாதிரி", voice, e => events.push(e), 0.8);
  speech.latest().onstart();
  const stale = speech.latest().onend;
  control.pause();
  stale();
  assert.throws(() => mic.provider.start("en-IN", () => {}), /already active/);
  control.resume();
  assert.equal(speech.latest().rate, 0.8);
  speech.latest().onstart();
  speech.latest().onend();
  assert.deepEqual(events, ["playing", "paused", "playing", "finished"]);
  mic.provider.start("en-IN", () => {}).cancel();
});

test("recognition and readback detect missing browser APIs", () => {
  assert.equal(recognitionProvider({}), null);
  assert.equal(playbackProvider({}), null);
});

for (const [language, transcript] of [["ta-IN", "தெருவிளக்கு எரியவில்லை"], ["en-IN", "The streetlight is out"]]) {
  test(`mock recognition starts, stops and delivers the transcript for ${language}`, () => {
    const mock = microphone();
    const events = [];
    const session = mock.provider.start(language, (event) => events.push(event));
    const native = mock.current();
    assert.equal(native.lang, language);
    assert.equal(native.interimResults, false);
    assert.equal(native.started, true);
    native.onstart();
    session.stop();
    assert.equal(native.stopped, true);
    const end = native.onend;
    native.onresult({ results: [[{ transcript }]] });
    end();
    assert.deepEqual(events, [{ type: "recording" }, { type: "result", text: transcript }]);
  });
}

test("denied permission can be retried with a fresh session", () => {
  const mock = microphone();
  const events = [];
  mock.provider.start("ta-IN", (event) => events.push(event));
  const denied = mock.current();
  denied.onerror({ error: "not-allowed" });
  mock.provider.start("ta-IN", (event) => events.push(event));
  assert.notEqual(mock.current(), denied);
  mock.current().onend();
  assert.deepEqual(events.map(({ reason }) => reason), ["denied", "noSpeech"]);
});

test("unsupported language is distinct from permission denial", () => {
  const mock = microphone();
  let received;
  mock.provider.start("ta-IN", (event) => { received = event; });
  mock.current().onerror({ error: "language-not-supported" });
  assert.deepEqual(received, { type: "error", reason: "languageUnavailable" });
});

test("cancellation aborts recognition and ignores late transcripts", () => {
  const mock = microphone();
  const session = mock.provider.start("en-IN", () => assert.fail("Cancelled session emitted an update"));
  const native = mock.current();
  const lateResult = native.onresult;
  session.cancel();
  lateResult({ results: [[{ transcript: "Old text" }]] });
  assert.equal(native.aborted, true);
});

test("recognition timeout aborts and reports a recoverable failure", async () => {
  const mock = microphone();
  const event = await new Promise((resolve) => mock.provider.start("en-IN", resolve, 1));
  assert.deepEqual(event, { type: "error", reason: "failed" });
  assert.equal(mock.current().aborted, true);
});

test("voice choice prefers a local language match, then an exact remote match", () => {
  const local = { lang: "ta-LK", localService: true };
  const remote = { lang: "ta-IN", localService: false };
  assert.equal(speaker([remote, local]).provider.voice("ta-IN"), local);
  assert.equal(speaker([remote]).provider.voice("ta-IN"), remote);
  assert.equal(speaker([remote]).provider.voice("ta-IN", true), undefined);
  assert.equal(speaker([remote, local]).provider.voice("ta-IN", true), local);
  assert.equal(speaker([remote]).provider.voice("en-IN"), undefined);
});

test("late voice availability can be observed and unsubscribed", () => {
  const voices = [];
  const mock = speaker(voices);
  const observed = [];
  const remove = mock.provider.onVoicesChanged(() => observed.push(mock.provider.voice("en-IN")));
  const voice = { lang: "en-US", localService: true };
  voices.push(voice);
  mock.engine.dispatchEvent(new Event("voiceschanged"));
  remove();
  mock.engine.dispatchEvent(new Event("voiceschanged"));
  assert.deepEqual(observed, [voice]);
});

test("mock playback can repeat edited text and stop without firing stale events", () => {
  const voice = { lang: "ta-IN", localService: true };
  const mock = speaker([voice]);
  const events = [];
  mock.provider.play("முதல் உரை", voice, (event) => events.push(event));
  assert.equal(mock.latest().lang, "ta-IN");
  mock.latest().onstart();
  mock.latest().onend();
  const stop = mock.provider.play("திருத்திய உரை", voice, (event) => events.push(event));
  const lateError = mock.latest().onerror;
  assert.equal(mock.latest().text, "திருத்திய உரை");
  stop();
  lateError();
  assert.equal(mock.cancellations(), 1);
  assert.deepEqual(events, ["playing", "finished"]);
});

test("a synthesis construction failure releases the microphone lock", () => {
  const voice = {lang: "ta-IN", localService: true};
  const broken = playbackProvider({
    speechSynthesis: speaker([voice]).engine,
    SpeechSynthesisUtterance: class { constructor() { throw Error("Synthetic failure"); } },
  });
  const events = [];
  broken.play("மாதிரி", voice, event => events.push(event));
  assert.deepEqual(events, ["failed"]);
  microphone().provider.start("ta-IN", () => {}).cancel();
});

test("synthesis errors reach the caller", () => {
  const voice = { lang: "en-IN", localService: false };
  const mock = speaker([voice]);
  let status;
  mock.provider.play("Test", voice, (event) => { status = event; });
  mock.latest().onerror();
  assert.equal(status, "failed");
});

test("long readback preserves Tamil graphemes and finishes only after the final chunk", () => {
  const voice = { lang: "ta-IN", localService: true };
  const mock = speaker([voice]);
  const text = "கோ".repeat(260) + " இறுதி";
  const events = [];
  mock.provider.play(text, voice, event => events.push(event));
  mock.latest().onstart();
  const chunks = [];
  while (events.at(-1) !== "finished" && chunks.length < 10) {
    const utterance = mock.latest();
    chunks.push(utterance.text);
    utterance.onend();
  }
  assert.ok(chunks.length > 1);
  assert.equal(chunks.join(""), text);
  const boundaries = new Set(Array.from(new Intl.Segmenter("ta").segment(text), part => part.index));
  let offset = 0;
  for (const chunk of chunks.slice(0, -1)) {
    offset += chunk.length;
    assert.ok(boundaries.has(offset));
  }
  assert.deepEqual(events, ["playing", "finished"]);
});
