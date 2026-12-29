"use client";

import { useEffect, useRef, useState } from "react";
import { categories, missingFields, type Draft, type Language } from "../lib/draft";
import { messages } from "../lib/messages";
import { recognitionProvider, type RecognitionEvent } from "../lib/speech";
import { SpeechPlayback } from "./speech-playback";

type AudioState = "waiting" | "recording" | "processing" | "cancelled" | "ready";
type AudioError = "unavailable" | Extract<RecognitionEvent, { type: "error" }>["reason"];
type Session = ReturnType<NonNullable<ReturnType<typeof recognitionProvider>>["start"]>;

export function Microphone() {
  return <span aria-hidden="true" className="mic-icon"><span /></span>;
}

export function Capture({ language, draft, update, onReview }: {
  language: Language;
  draft: Draft;
  update: (field: keyof Draft, value: string) => void;
  onReview: () => void;
}) {
  const t = messages[language];
  const session = useRef<Session | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [audio, setAudio] = useState<AudioState>();
  const [error, setError] = useState<AudioError>();
  const [playbackBusy, setPlaybackBusy] = useState(false);
  const [validated, setValidated] = useState(false);
  const missing = validated ? missingFields(draft) : [];
  const active = audio === "waiting" || audio === "recording" || audio === "processing";
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const capability = window.setTimeout(() => setAvailable(Boolean(recognitionProvider())), 0);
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
        update("description", event.text.slice(0, 3000));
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

  function fieldProps(field: keyof Draft) {
    return {
      id: field,
      name: field,
      required: true,
      value: draft[field],
      "aria-invalid": missing.includes(field) || undefined,
      "aria-describedby": missing.includes(field) ? `${field}-error` : undefined,
    };
  }

  function fieldError(field: keyof Draft) {
    return missing.includes(field) && <p className="error" id={`${field}-error`}>{t.fieldRequired}</p>;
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
          { id: "instructions", label: t.listenInstructions, text: t.captureHint },
          { id: "transcript", label: t.listenTranscript, text: draft.description },
        ]} />
      </div>
      <form ref={form} className="fields" noValidate onSubmit={(event) => {
        event.preventDefault();
        if (active) return;
        const first = missingFields(draft)[0];
        if (first) {
          setValidated(true);
          form.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
        } else {
          onReview();
        }
      }}>
        {missing.length > 0 && <p role="alert" className="error">{t.required}</p>}
        <div>
          <label htmlFor="description">{t.description}</label>
          <textarea {...fieldProps("description")} readOnly={active} maxLength={3000} rows={4}
            onChange={(event) => update("description", event.target.value)} />
          {fieldError("description")}
        </div>
        <div>
          <label htmlFor="location">{t.location}</label>
          <input {...fieldProps("location")} maxLength={240}
            onChange={(event) => update("location", event.target.value)} />
          {fieldError("location")}
        </div>
        <div>
          <label htmlFor="category">{t.category}</label>
          <select {...fieldProps("category")} onChange={(event) => update("category", event.target.value)}>
            <option value="">{t.select}</option>
            {categories.map((category, index) => <option key={category} value={category}>{t.issues[index]}</option>)}
          </select>
          {fieldError("category")}
        </div>
        <button className="button primary" disabled={active}>{t.next}</button>
      </form>
    </div>
  );
}
