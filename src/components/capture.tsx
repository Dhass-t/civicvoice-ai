"use client";

import { useEffect, useRef, useState } from "react";
import { commandFor, type Command, type Prompt } from "../lib/voice";
import { unclearDuration } from "../lib/spoken-facts";
import { validLocation } from "../lib/location";
import { type Field, type Language } from "../lib/draft";
import { messages } from "../lib/messages";
import { recognitionProvider, type RecognitionEvent } from "../lib/speech";
import { SpeechPlayback } from "./speech-playback";
import {canRecord} from "../lib/recorder";
import {ManualRecorder} from "./manual-recorder";

type AudioState = "waiting" | "recording" | "processing" | "cancelled" | "ready";
type AudioError = "unavailable" | Extract<RecognitionEvent, { type: "error" }>["reason"];
type Session = ReturnType<NonNullable<ReturnType<typeof recognitionProvider>>["start"]>;

export function Microphone() {
  return <span aria-hidden="true" className="mic-icon"><span /></span>;
}

type Reading = {id: string; label: string; text: string; prompt?: Prompt};

export function VoiceGuide({ language, readings, update, onCommand, onBusy, onCapture, onRecorded, complaint, maxLength=3000 }: {
  onRecorded?: (text:string)=>void;
  onCapture?: (active:boolean)=>void;
  maxLength?: number;
  complaint?: string;
  language: Language;
  readings: Reading[];
  update?: (answer: string) => void;
  onCommand?: (command: Command | undefined, text: string) => string | undefined;
  onBusy?: (busy: boolean) => void;
}) {
  const t = messages[language];
  const longAnswer = complaint !== undefined;
  const tamil = language === "ta-IN";
  const session = useRef<Session | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [audio, setAudio] = useState<AudioState>();
  const [error, setError] = useState<AudioError>();
  const [playbackBusy, setPlaybackBusy] = useState(false);
  const active = audio === "waiting" || audio === "recording" || audio === "processing";
  const replay = useRef<(() => void) | null>(null);
  const [feedback, setFeedback] = useState("");
  const [interim,setInterim] = useState("");
  const repeatTimer = useRef<number | undefined>(undefined);
  const [dictated, setDictated] = useState(false);
  const [commandMode, setCommandMode] = useState(false);
  const [manual,setManual]=useState(false);
  const [capturing,setCapturing]=useState(false);

  useEffect(() => {
    const leave = () => {
      if (!document.hidden) return;
      window.clearTimeout(repeatTimer.current);
      if (session.current) cancel();
    };
    document.addEventListener("visibilitychange", leave);
    const capability = window.setTimeout(() => {
      setManual(canRecord());
      setAvailable(window.isSecureContext && Boolean(recognitionProvider()));
    }, 0);
    return () => {
      document.removeEventListener("visibilitychange", leave);
      window.clearTimeout(capability);
      window.clearTimeout(repeatTimer.current);
      session.current?.cancel();
      session.current = null;
    };
  }, []);

  function fail(reason: AudioError) {
    setAudio(undefined);
    setError(reason);
  }

  function start(command = false) {
    setInterim("");
    const provider = recognitionProvider();
    if (!provider) return fail("unavailable");
    if (session.current || playbackBusy) return;
    window.clearTimeout(repeatTimer.current);
    setCommandMode(command);
    setFeedback("");
    setError(undefined);
    setAudio("waiting");
    try {
      let completed = false;
      const current = provider.start(language, (event) => {
        if (event.type === "recording") return setAudio("recording");
        completed = true;
        session.current = null;
        const write = (text:string) => update?.([complaint?.trimEnd(),text].filter(Boolean).join(" "));
        if (event.type === "error") {
          if (event.partial) write(event.partial);
          return fail(event.reason);
        }
        if (command) {
          const action = commandFor(event.text);
          setAudio(undefined);
          if (action === "repeat") repeatTimer.current = window.setTimeout(() => replay.current?.(), 250);
          else if (action === "stop") setAudio("cancelled");
          else setFeedback(onCommand?.(action, event.text) ?? t.commandRetry);
          return;
        }
        write(event.text);
        setDictated(true);
        setAudio("ready");
      },longAnswer && !command ? 300000 : 45000,setInterim,longAnswer && !command);
      if (!completed) session.current = current;
    } catch (failure) {
      fail(failure instanceof DOMException && (failure.name === "NotAllowedError" || failure.name === "SecurityError")
        ? "denied" : "failed");
    }
  }

  function stop() {
    setAudio("processing");
    session.current?.stop();
  }

  function cancel() {
    session.current?.cancel();
    session.current = null;
    setAudio("cancelled");
  }


  useEffect(() => { onBusy?.(active || playbackBusy || capturing); }, [active, playbackBusy, capturing, onBusy]);
  useEffect(() => { onCapture?.(active || capturing); }, [active,capturing,onCapture]);

  const issue = error ? t[error] : available === false && !manual ? t.unavailable : "";
  const locked = capturing || !available || playbackBusy || audio === "waiting" || audio === "processing";
  return <section className="voice-panel" aria-label={t.listenInstructions}>
    <p id="microphone-disclosure">{manual ? (onCommand && (tamil ? "குரல் கட்டளைகளை உலாவி பேச்சுச் சேவைக்கு அனுப்பலாம்." : "Voice commands may send audio to your browser’s speech service.")) : t.permission}</p>
    {manual && update && <ManualRecorder language={language} existing={complaint} maxLength={maxLength}
      recognition={!!available} disabled={active || playbackBusy} onBusy={setCapturing} update={onRecorded ?? update}/>}
    {!manual && available && update && <p>{tamil?"ஒலிப்பதிவு வசதி இல்லை. நேரடி உரை மட்டும். பேச்சு இடைநிறுத்தத்தில் நிற்கலாம்.":"Audio recording unavailable. Live dictation only, which may stop during pauses."}</p>}
    {!manual && longAnswer && <p>{tamil
      ? "தமிழில் பேசுங்கள். முடித்ததும் பதிவை நிறுத்தவும். புதிய பதிவு ஏற்கெனவே உள்ள உரையுடன் சேரும். மாற்ற வேண்டிய உரையை முதலில் நீக்கவும்."
      : "Speak in English. Tap Stop recording when finished. New speech adds to your text. Delete any words you want to replace first."}</p>}
    <div className="mic-actions">
      {!manual && update && <button type="button" className="mic-button" aria-describedby="microphone-disclosure"
        data-recording={active && !commandMode} disabled={locked || (active && commandMode)}
        onClick={() => active ? stop() : start()}>
        <span className="mic-disc">{active && !commandMode ? <span aria-hidden="true">■</span> : <Microphone />}</span>
        {active && !commandMode ? t.stop : complaint?.trim() ? (tamil ? "தொடர்ந்து பேசவும்" : "Continue recording") : error || dictated ? t.retry : t.mic}
      </button>}
      {onCommand && <button type="button" className="button secondary" aria-describedby="microphone-disclosure"
        data-recording={active && commandMode} disabled={locked || (active && !commandMode)}
        onClick={() => active ? stop() : start(true)}>
        <span aria-hidden="true">{active && commandMode ? "■" : "💬"}</span>{active && commandMode ? t.stop : t.command}
      </button>}
      {active && <button type="button" className="button secondary" onClick={cancel}>{t.cancel}</button>}
    </div>
    <p role="status">{audio ? t[audio] : feedback}</p>
    {active && interim && <p>{interim}</p>}
    {issue && <p role="alert">{issue}</p>}
    <SpeechPlayback language={language} guideHint={readings[0]?.id === "review" ? t.reviewHelp : undefined} disabled={active || capturing} playRef={replay} onBusy={setPlaybackBusy}
      readings={readings.map((reading, index) => index ? reading : {
        ...reading, text: [issue, feedback, reading.text].filter(Boolean).join(". "),
      })} />
  </section>;
}

export function Capture({ language, field, prompt, value, update, answer, back }: {
  language: Language;
  field: Field;
  prompt: string;
  value: string;
  update: (value: string) => void;
  back: () => void;
  answer: (value: string) => void;
}) {
  const t = messages[language];
  const [active, setActive] = useState(false);
  const [validated, setValidated] = useState(false);
  const durationError = field === "duration" && unclearDuration(value);
  const invalid = durationError || !value.trim() || (field === "location" && !validLocation(value));
  const required = field === "description" || field === "location";
  const form = useRef<HTMLFormElement>(null);
  const durationHint = language === "ta-IN" ? "கால அளவையும் அலகையும் கூறவும்." : "Say the duration with its unit, for example three to four years.";
  const question = [validated && durationError ? durationHint : validated && invalid ? (field === "location" ? t.locationHelp : t.fieldRequired) : "",
    prompt, field === "description" ? t.welcomeVoice : "", t.answerHint,
    field === "description" ? t.commandHint : "", required ? "" : t.skipHint].filter(Boolean).join(". ");

  return (
    <div className="workspace">
      <VoiceGuide language={language} update={update} onBusy={setActive} complaint={field === "description" ? value : undefined}
        onCommand={command => {
          if (command === "back") back();
          else if (command === "skip" && !required) answer("");
          else if (command === "correct" || command === "no") {
            form.current?.parentElement?.querySelector<HTMLButtonElement>(".mic-button")?.focus();
            return field === "description" ? (language === "ta-IN" ? "தவறான உரையை நீக்கிவிட்டு மீண்டும் பேசவும்." : "Delete the incorrect text before recording again.") : t.correctionHint;
          } else if (command === "next" || command === "yes") {
            if (invalid) {
              setValidated(true);
              return durationError ? durationHint : field === "location" ? t.locationHelp : t.fieldRequired;
            }
            answer(value);
          } else return t.commandRetry;
          return "";
        }}
        readings={[
          { id: "instructions", label: t.listenInstructions, text: question, prompt: field },
          { id: "transcript", label: t.listenTranscript, text: value },
        ]} />
      <form ref={form} className="fields" noValidate onSubmit={(event) => {
        event.preventDefault();
        if (active) return;
        if (invalid) {
          setValidated(true);
          form.current?.querySelector("textarea")?.focus();
        } else answer(value);
      }}>
        <div>
          <label htmlFor={field}>{t[field]}</label>
          <textarea id={field} value={value} required={required} readOnly={active} maxLength={3000}
            aria-invalid={validated && invalid}
            aria-describedby={validated && invalid ? `${field}-error` : undefined}
            rows={field === "description" ? 4 : 2}
            onChange={event => update(event.target.value)} />
          {validated && invalid && <p id={`${field}-error`} role="alert" className="error">
            {durationError ? (language === "ta-IN" ? "கால அளவையும் அலகையும் கூறவும். எடுத்துக்காட்டு: 3 முதல் 4 ஆண்டுகள்." : "Include the unit or range, for example 3 to 4 years.") : field === "location" && value.trim() ? t.locationHelp : t.fieldRequired}
          </p>}
        </div>
        <button className="button primary" disabled={active}><span aria-hidden="true">→</span>{t.next}</button>
        {!required && <button type="button" className="button secondary" disabled={active}
          onClick={() => answer("")}><span aria-hidden="true">↷</span>{t.unknown}</button>}
      </form>
    </div>
  );
}
