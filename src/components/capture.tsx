"use client";

import { useEffect, useRef, useState } from "react";
import { validLocation } from "../lib/location";
import { type Field, type Language } from "../lib/draft";
import { messages } from "../lib/messages";
import { recognitionProvider, type RecognitionEvent } from "../lib/speech";
import { SpeechPlayback } from "./speech-playback";

type AudioState = "waiting" | "recording" | "processing" | "cancelled" | "ready";
type AudioError = "unavailable" | Extract<RecognitionEvent, { type: "error" }>["reason"];
type Session = ReturnType<NonNullable<ReturnType<typeof recognitionProvider>>["start"]>;

export function Microphone() {
  return <span aria-hidden="true" className="mic-icon"><span /></span>;
}

export function Capture({ language, field, prompt, value, update, answer }: {
  language: Language;
  field: Field;
  prompt: string;
  value: string;
  update: (value: string) => void;
  answer: (value: string) => void;
}) {
  const t = messages[language];
  const session = useRef<Session | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [audio, setAudio] = useState<AudioState>();
  const [error, setError] = useState<AudioError>();
  const [playbackBusy, setPlaybackBusy] = useState(false);
  const [validated, setValidated] = useState(false);
  const invalid = !value.trim() || (field === "location" && !validLocation(value));
  const required = field === "description" || field === "location";
  const active = audio === "waiting" || audio === "recording" || audio === "processing";
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const capability = window.setTimeout(() => setAvailable(window.isSecureContext && Boolean(recognitionProvider())), 0);
    return () => {
      window.clearTimeout(capability);
      session.current?.cancel();
      session.current = null;
    };
  }, []);

  function fail(reason: AudioError) {
    setAudio(undefined);
    setError(reason);
  }

  function start() {
    const provider = recognitionProvider();
    if (!provider) return fail("unavailable");
    if (session.current || playbackBusy) return;
    setError(undefined);
    setAudio("waiting");
    try {
      let completed = false;
      const current = provider.start(language, (event) => {
        if (event.type === "recording") return setAudio("recording");
        completed = true;
        session.current = null;
        if (event.type === "error") return fail(event.reason);
        update(event.text);
        setAudio("ready");
      });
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

  return (
    <div className="workspace">
      <div className="voice-panel">
        <p id="microphone-disclosure">{t.permission}</p>
        <div className="mic-actions">
          <button className="mic-button" type="button" aria-describedby="microphone-disclosure"
            disabled={available !== true || playbackBusy || audio === "waiting" || audio === "processing"}
            onClick={audio === "recording" ? stop : start}>
            <span className="mic-disc"><Microphone /></span>
            {audio === "recording" ? t.stop : error || audio === "ready" ? t.retry : t.mic}
          </button>
          {active && <button type="button" className="button secondary" onClick={cancel}>{t.cancel}</button>}
        </div>
        <p role="status">{audio ? t[audio] : available === false ? t.unavailable : ""}</p>
        {error && <p role="alert" className="error">{t[error]}</p>}
        <SpeechPlayback language={language} disabled={active} onBusy={setPlaybackBusy} readings={[
          { id: "instructions", label: t.listenInstructions, text: prompt },
          { id: "transcript", label: t.listenTranscript, text: value },
        ]} />
      </div>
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
            {field === "location" && value.trim() ? t.locationHelp : t.fieldRequired}
          </p>}
        </div>
        <button className="button primary" disabled={active}>{t.next}</button>
        {!required && <button type="button" className="button secondary" disabled={active}
          onClick={() => answer("")}>{t.unknown}</button>}
      </form>
    </div>
  );
}
