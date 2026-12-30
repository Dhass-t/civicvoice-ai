"use client";

import { useRef, useState } from "react";
import { messages } from "../lib/messages";
import { validLocation } from "../lib/location";
import type { Language } from "../lib/draft";
import { canApprovePetition, evidenceItems, formatPetitionDate, petitionFields, type Petition } from "../lib/petition";
import { petitionMessages } from "../lib/petition-messages";
import { historyMessages } from "../lib/history-messages";
import { SpeechPlayback } from "./speech-playback";
import { SubmissionHelp } from "./submission-help";

export function PetitionPreview({ language, petition, update, onSave, saving, readOnly, initiallyApproved, demo, routeId, localVoiceOnly, purpose = "complaint" }: {
  language: Language;
  petition: Petition;
  update?: (value: Petition) => void;
  onSave?: (approved: boolean) => void;
  saving?: boolean;
  readOnly?: boolean;
  initiallyApproved?: boolean;
  demo?: boolean;
  routeId?: string;
  localVoiceOnly?: boolean;
  purpose?: "complaint" | "reply";
}) {
  const [reviewed, setReviewed] = useState(false);
  const locationError = purpose === "complaint" && !validLocation(petition.location);
  const [approval, setApproved] = useState(Boolean(initiallyApproved));
  const approved = approval && !locationError;
  const [playing, setPlaying] = useState(false);
  const article = useRef<HTMLElement>(null);
  const t = petitionMessages[language];
  const h = historyMessages[language];
  const evidence = evidenceItems(petition.evidence);
  const date = formatPetitionDate(petition.date, language);
  const details = (["location", "district", "duration"] as const).filter(field => petition[field].trim());
  const action = petition.action.trim();
  const reference = petition.reference.trim();
  const reading = [
    ...(["sender", "recipient", "date", "subject"] as const).map(field => [t[field], field === "date" ? date : petition[field]]),
    [t.salutation],
    [t.description, petition.description],
    ...details.map(field => [t[field], petition[field]]),
    ...(action ? [[t.action, action]] : []),
    ...(reference ? [[t.reference, reference]] : []),
    ...(evidence.length ? [[t.evidence, ...evidence]] : []),
    [t.closing], [t.signature],
  ].map(parts => parts.filter(Boolean).join(". ")).join("\n");

  async function print() {
    await document.fonts.ready;
    if (article.current?.hasAttribute("data-approved")) window.print();
  }

  function downloadText() {
    if (demo || !article.current?.hasAttribute("data-approved")) return;
    const text = article.current.innerText;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "petition.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="petition-workspace">
      {!readOnly && <p className="lead petition-controls">{t.hint}</p>}
      {!readOnly && <details className="petition-edit petition-controls">
        <summary>{t.edit}</summary>
        <fieldset className="fields" disabled={playing || saving}>
          <legend className="sr-only">{t.edit}</legend>
          {petitionFields.map(field => {
            const props = {
              id: `petition-${field}`,
              value: petition[field],
              "aria-invalid": field === "location" && locationError,
              "aria-describedby": field === "location" && locationError ? "petition-location-error" : undefined,
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                setReviewed(false);
                setApproved(false);
                update?.({ ...petition, [field]: event.target.value });
              },
            };
            return (
              <div key={field}>
                <label htmlFor={props.id}>{field === "sender" ? t.senderEdit : field === "recipient" ? t.recipientEdit : t[field]}</label>
                {(["sender", "recipient", "description", "action", "evidence"] as const).some(key => key === field)
                  ? <textarea {...props} rows={field === "description" ? 6 : 3} />
                  : <input {...props} type={field === "date" ? "date" : "text"} max={field === "date" ? "9999-12-31" : undefined} />}
              </div>
            );
          })}
        </fieldset>
      </details>}
      <article className="petition-paper" lang={language} aria-label={t.title} ref={article}
        data-approved={approved ? "" : undefined}>
        {demo && <p className="demo-banner">{h.demoPrint}</p>}
        <div className="petition-address">
          <h2>{t.sender}</h2>
          <p>{petition.sender}</p>
        </div>
        <div className="petition-address">
          <h2>{t.recipient}</h2>
          <p>{petition.recipient}</p>
        </div>
        <p><strong>{t.date}</strong>{date && <> · <time dateTime={petition.date}>{date}</time></>}</p>
        <p className="petition-subject"><strong>{t.subject}</strong>{petition.subject && ` · ${petition.subject}`}</p>
        <p className="petition-salutation">{t.salutation}</p>
        <section aria-label={t.description}>
          <p>{petition.description}</p>
          {details.length > 0 && <dl className="petition-facts">
            {details.map(field => <div key={field}><dt>{t[field]}</dt><dd>{petition[field]}</dd></div>)}
          </dl>}
        </section>
        {action && <section><h2>{t.action}</h2><p>{action}</p></section>}
        {reference && <section><h2>{t.reference}</h2><p>{reference}</p></section>}
        {evidence.length > 0 && <section>
          <h2>{t.evidence}</h2>
          <ol>{evidence.map((item, index) => <li key={index}>{item}</li>)}</ol>
        </section>}
        <div className="petition-signature">
          <p>{t.closing}</p>
          <p className="signature-line">{t.signature}</p>
        </div>
      </article>
      <div className="petition-controls">
        <SpeechPlayback language={language} onBusy={setPlaying} localOnly={localVoiceOnly}
          adjustable={!demo} guideHint={!readOnly && purpose === "complaint" ? messages[language].petitionHelp : undefined}
          readings={[{ id: "petition", label: t.listen, text: readOnly ? reading : reading + "\n" + messages[language].approveVoice }]} />
        {locationError && <p role="alert" id="petition-location-error" className="error">{messages[language].locationHelp}</p>}
        {!readOnly && <><label className="petition-reviewed">
          <input type="checkbox" checked={reviewed} disabled={playing}
            onChange={event => { setReviewed(event.target.checked); setApproved(false); }} />
          {t.reviewed}
        </label>
        {(!petition.subject.trim() || !petition.description.trim()) && <p className="error">{t.required}</p>}
        {petition.date && !date && <p className="error">{t.invalidDate}</p>}</>}
        <div className="actions">
          {!readOnly && <button type="button" className="button primary"
            disabled={approved || saving || !canApprovePetition(petition, reviewed, playing, purpose)}
            onClick={() => setApproved(true)}><span aria-hidden="true">✓</span>{t.approve}</button>}
          {approved && <button type="button" className="button secondary" disabled={playing} onClick={print}><span aria-hidden="true">🖨</span>{t.print}</button>}
          {approved && !demo && <button type="button" className="button secondary" disabled={playing}
            aria-describedby="download-hint" onClick={downloadText}>{t.download}</button>}
          {onSave && <button type="button" className="button secondary" disabled={playing || saving}
            onClick={() => onSave(approved)}>{approved ? h.saveReady : h.saveDraft}</button>}
        </div>
        {onSave && <p>{h.saveHint}</p>}
        {!readOnly && <p role="status">{approved ? t.approved : ""}</p>}
        {approved && <p>{t.printHint}</p>}
        {approved && !demo && <p id="download-hint">{t.downloadHint}</p>}
        {approved && routeId !== undefined && <SubmissionHelp language={language} petition={petition} routeId={routeId}
          demo={Boolean(demo)} print={print} />}
      </div>
    </div>
  );
}
