"use client";

import { useEffect, useRef, useState } from "react";
import type { Language } from "../lib/draft";
import { analyseReply, readReplyFile, replyFollowUp, type Finding, type ReplyError } from "../lib/reply";
import { replyMessages } from "../lib/reply-messages";
import { petitionDate, type Petition } from "../lib/petition";
import { PetitionPreview } from "./petition-preview";
import { SpeechPlayback } from "./speech-playback";

export function ReplyAssistant({ language }: { language: Language }) {
  const t = replyMessages[language];
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ findings: Finding[]; limited: boolean }>();
  const [checked, setChecked] = useState<number[]>([]);
  const [petition, setPetition] = useState<Petition>();
  const [status, setStatus] = useState<"reading" | "loaded">();
  const [error, setError] = useState<ReplyError>();
  const fileRequest = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const drafting = Boolean(petition);

  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result, drafting]);

  function replace(value: string) {
    fileRequest.current++;
    setText(value);
    setResult(undefined);
    setChecked([]);
    setStatus(undefined);
    setError(undefined);
  }

  async function openFile(file: File) {
    const request = ++fileRequest.current;
    setError(undefined);
    setStatus("reading");
    const loaded = await readReplyFile(file);
    if (request !== fileRequest.current) return;
    if (loaded.error) {
      setStatus(undefined);
      setError(loaded.error);
      return;
    }
    replace(loaded.text);
    setStatus("loaded");
    input.current?.focus();
  }

  function analyse() {
    setStatus(undefined);
    const next = analyseReply(text);
    setError(next.error);
    setChecked([]);
    setResult(next.error ? undefined : { findings: next.findings, limited: next.limited });
  }

  if (petition) return (
    <div className="reply-workspace">
      <div className="reply-controls">
        <button className="back" type="button" onClick={() => setPetition(undefined)}>← {t.return}</button>
        <h2 tabIndex={-1} ref={heading}>{t.draftTitle}</h2>
      </div>
      <PetitionPreview purpose="reply" language={language} petition={petition} update={setPetition} localVoiceOnly />
    </div>
  );

  const reading = result?.findings.length
    ? [t.limits, ...result.findings.map(({ kind, value, ambiguous }) =>
      `${t.label[kind]}. ${value}. ${t.explanation[kind]}${ambiguous ? ` ${t.uncertainDate}` : ""}`)].join("\n")
    : t.none;

  return (
    <div className="reply-workspace reply-controls">
      <p className="lead">{t.intro} {t.privacy}</p>
      <form className="fields" onSubmit={event => { event.preventDefault(); analyse(); }}>
        <div>
          <label htmlFor="reply-file">{t.file}</label>
          <input id="reply-file" type="file" accept=".txt,text/plain" onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void openFile(file);
          }} />
        </div>
        <div>
          <label htmlFor="reply-text">{t.input}</label>
          <textarea id="reply-text" rows={7} ref={input} value={text} onChange={event => replace(event.target.value)} />
        </div>
        {status && <p role="status">{t[status]}</p>}
        {error && <p role="alert" className="error">{t.errors[error]}</p>}
        <div className="actions">
          <button className="button primary" disabled={status === "reading"}>{t.analyse}</button>
          <button className="button secondary" type="button" disabled={!text && !error && !status}
            onClick={() => { replace(""); input.current?.focus(); }}>{t.clear}</button>
        </div>
      </form>
      {result && <div className="reply-columns">
        <section className="review-card" aria-labelledby="reply-findings">
          <h2 id="reply-findings" tabIndex={-1} ref={heading}>{t.results}</h2>
          <p>{t.limits}</p>
          {!result.findings.length && <p>{t.none}</p>}
          {result.limited && <p>{t.limited}</p>}
          {result.findings.length > 0 && <ul className="reply-findings">
            {result.findings.map((finding, index) => (
              <li key={index}>
                <h3>{t.label[finding.kind]}</h3>
                <p><strong>{finding.value}</strong></p>
                <p>{t.explanation[finding.kind]} {finding.ambiguous && t.uncertainDate}</p>
                <figure>
                  <figcaption>{t.quote}</figcaption>
                  <blockquote>{finding.quote}</blockquote>
                </figure>
                <label className="petition-reviewed">
                  <input type="checkbox" checked={checked.includes(index)}
                    aria-label={`${t.select} · ${finding.value}`}
                    onChange={event => {
                      const include = event.target.checked;
                      setChecked(current => include ? [...current, index] : current.filter(item => item !== index));
                    }} />{t.select}
                </label>
              </li>
            ))}
          </ul>}
          <SpeechPlayback language={language} localOnly readings={[{ id: "reply", label: t.listen, text: reading }]} />
          {result.findings.length > 0 && <p>{t.draftHint}</p>}
          <button className="button primary reply-draft-action" type="button" onClick={() => {
            setPetition(replyFollowUp(language, result.findings.filter((_, index) => checked.includes(index)), petitionDate(new Date())));
          }}>{t.draft}</button>
        </section>
        <section className="review-card" aria-labelledby="reply-original">
          <h2 id="reply-original">{t.original}</h2>
          <p className="reply-original">{text}</p>
        </section>
      </div>}
    </div>
  );
}
