"use client";

import { useEffect, useRef, useState } from "react";
import { categories, missingFields, type Draft, type Language } from "../lib/draft";
import { messages } from "../lib/messages";
import { getRecognition, type Recognition } from "../lib/speech";

type AudioState = "waiting" | "recording" | "processing" | "cancelled" | "ready";
type AudioError = "unavailable" | "denied" | "noSpeech" | "failed";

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
  const session = useRef<Recognition | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [audio, setAudio] = useState<AudioState>();
  const [error, setError] = useState<AudioError>();
  const [validated, setValidated] = useState(false);
  const missing = validated ? missingFields(draft) : [];
  const active = audio === "waiting" || audio === "recording" || audio === "processing";
  const form = useRef<HTMLFormElement>(null);

  function release(abort: boolean) {
    if (timer.current) clearTimeout(timer.current);
    const current = session.current;
    session.current = null;
    if (!current) return;
    current.onstart = current.onresult = current.onerror = current.onend = null;
    if (abort) current.abort();
  }

  useEffect(() => {
    const capability = window.setTimeout(() => setAvailable(Boolean(getRecognition())), 0);
    return () => {
      window.clearTimeout(capability);
      release(true);
    };
  }, []);

  function fail(reason: AudioError, abort = false) {
    release(abort);
    setAudio(undefined);
    setError(reason);
  }

  function start() {
    const Constructor = getRecognition();
    if (!Constructor) return fail("unavailable");
    if (session.current) return;
    try {
      const current = new Constructor();
      session.current = current;
      current.lang = language;
      current.onstart = () => setAudio("recording");
      current.onresult = ({ results }) => {
        const transcript = results[0]?.[0]?.transcript.trim();
        if (!transcript) return fail("noSpeech");
        update("description", [draft.description.trim(), transcript].filter(Boolean).join(" ").slice(0, 3000));
        release(false);
        setAudio("ready");
      };
      current.onerror = ({ error: code }) => {
        if (code === "not-allowed" || code === "service-not-allowed") return fail("denied");
        fail(code === "no-speech" ? "noSpeech" : "failed");
      };
      current.onend = () => fail("noSpeech");
      setError(undefined);
      setAudio("waiting");
      current.start();
      timer.current = setTimeout(() => fail("failed", true), 45000);
    } catch {
      fail("failed", true);
    }
  }

  function stop() {
    setAudio("processing");
    try {
      session.current?.stop();
    } catch {
      fail("failed", true);
    }
  }

  function cancel() {
    release(true);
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
            disabled={available !== true || audio === "waiting" || audio === "processing"}
            onClick={audio === "recording" ? stop : start}>
            <span className="mic-disc"><Microphone /></span>
            {audio === "recording" ? t.stop : t.mic}
          </button>
          {active && <button type="button" className="button secondary" onClick={cancel}>{t.cancel}</button>}
        </div>
        <p role="status">{audio ? t[audio] : available === false ? t.unavailable : ""}</p>
        {error && <p role="alert" className="error">{t[error]}</p>}
      </div>
      <form ref={form} className="fields" noValidate onSubmit={(event) => {
        event.preventDefault();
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
