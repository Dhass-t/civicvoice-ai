"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  changeRecord, followUpPetition, methods, reminderDue, transitions,
  type ComplaintRecord, type HistoryAction, type Method, type Mode,
} from "../lib/complaint-history";
import { changeSavedComplaint, listComplaints, saveNewComplaint, StaleComplaint } from "../lib/complaint-store";
import { emptyDraft, type Language } from "../lib/draft";
import { historyMessages } from "../lib/history-messages";
import { replyMessages } from "../lib/reply-messages";
import { createPetition, formatPetitionDate, petitionDate, retainedRoute } from "../lib/petition";
import { PetitionPreview } from "./petition-preview";

export function ComplaintHistory({ language, mode, initialId = "", openReply }: {
  language: Language;
  mode: Mode;
  initialId?: string;
  openReply: (id: string) => void;
}) {
  const t = historyMessages[language];
  const [records, setRecords] = useState<ComplaintRecord[]>();
  const [selected, setSelected] = useState(initialId);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const [today, setToday] = useState(() => petitionDate(new Date()));
  const record = records?.find(item => item.id === selected);
  const demo = mode === "demo";

  useEffect(() => {
    let active = true;
    listComplaints(mode).then(items => { if (active) setRecords(items); })
      .catch(() => { if (active) setError("storage"); });
    return () => { active = false; };
  }, [mode, reload]);

  useEffect(() => {
    const refresh = () => setToday(petitionDate(new Date()));
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 60_000);
    return () => { window.removeEventListener("focus", refresh); window.clearInterval(timer); };
  }, []);

  function reloadList() {
    setRecords(undefined);
    setError("");
    setSelected("");
    setReload(current => current + 1);
  }

  async function persist<T>(operation: () => Promise<T>, success: (result: T) => void) {
    setBusy(true);
    setError("");
    try { success(await operation()); }
    catch (reason) { setError(reason instanceof StaleComplaint ? "stale" : "storage"); }
    finally { setBusy(false); }
  }

  function createSample() {
    const tamil = language === "ta-IN";
    const petition = createPetition({
      phase: "confirmed", skipped: [],
      draft: {
        ...emptyDraft, category: "lights",
        description: tamil ? "மாதிரி தெருவில் ஒரு தெருவிளக்கு எரியவில்லை." : "A streetlight on Sample Street is out.",
        location: tamil ? "மாதிரி தெரு" : "Sample Street",
        action: tamil ? "தெருவிளக்கைச் சரிசெய்யவும்." : "Please repair the streetlight.",
      },
    }, language, today);
    if (!petition) return;
    void persist(() => saveNewComplaint({ mode: "demo", language, routeId: "general", petition }, false), sample => {
      setRecords(items => [sample, ...(items ?? [])]);
      setSelected(sample.id);
    });
  }

  function update(action: HistoryAction) {
    if (!record || busy) return;
    const next = changeRecord(record, action, Date.now());
    if (!next) { setError("storage"); return; }
    void persist(() => changeSavedComplaint(record, next), () => {
      setRecords(items => [next, ...(items ?? []).filter(item => item.id !== record.id)]);
    });
  }

  function remove() {
    if (!record || busy) return;
    void persist(() => changeSavedComplaint(record), () => {
      setRecords(items => items?.filter(item => item.id !== record.id));
      setSelected("");
    });
  }

  return (
    <div className="history-workspace">
      <div className="history-controls">
        {demo && <p className="demo-banner">{t.demoNotice}</p>}
        <p className="lead">{t.privacy}</p>
        {error && <div role="alert">
          <p className="error">{error === "stale" ? t.stale : t.saveFailed}</p>
          {(!records || error === "stale") && <button type="button" className="button secondary" onClick={reloadList}>{t.reload}</button>}
        </div>}
      </div>
      {record ? <RecordDetails key={`${record.id}-${record.revision}`} record={record} language={language}
        today={today} busy={busy || error === "stale"} update={update} remove={remove}
        openReply={() => openReply(record.id)}
        close={() => { setError(""); setSelected(""); }} /> : (
        <div className="history-controls">
          {demo && <button type="button" className="button primary" disabled={busy || !records} onClick={createSample}>{t.newDemo}</button>}
          {!records && !error && <p role="status">{t.loading}</p>}
          {records?.length === 0 && <p>{t.empty}</p>}
          <ul className="saved-list">
            {records?.map(item => (
              <li key={item.id}>
                <button className="button secondary" type="button" onClick={() => setSelected(item.id)}>
                  {item.petition.subject || t.untitled}
                </button>
                <p>{t.status[item.status]}{reminderDue(item, today) && ` · ${t.due}`}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function RecordDetails({ record, language, today, busy, close, update, remove, openReply }: {
  record: ComplaintRecord;
  language: Language;
  today: string;
  busy: boolean;
  close: () => void;
  update: (action: HistoryAction) => void;
  remove: () => void;
  openReply: () => void;
}) {
  const [view, setView] = useState<"status" | "saved" | "edit" | "followUp">("status");
  const [petition, setPetition] = useState(record.petition);
  const [deleting, setDeleting] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const t = historyMessages[language];
  const demo = record.mode === "demo";

  useEffect(() => { heading.current?.focus(); }, [view]);

  function prepareFollowUp() {
    const prepared = followUpPetition(record, today);
    if (!prepared) return;
    setPetition(prepared);
    setView("followUp");
  }

  if (view !== "status") {
    const editing = view === "edit";
    const saved = view === "saved";
    const routeId = saved ? record.routeId : retainedRoute(record.routeId, followUpPetition(record, today), petition);
    return <>
      <div className="history-controls">
        <button type="button" className="back" disabled={busy} onClick={() => setView("status")}>← {t.history}</button>
        <h2 tabIndex={-1} ref={heading}>{view === "followUp" ? t.followUpTitle : editing ? t.edit : t.view}</h2>
      </div>
      <PetitionPreview key={view} language={record.language} petition={saved ? record.petition : petition}
        readOnly={saved} initiallyApproved={saved && record.status !== "draft"} demo={demo}
        routeId={editing ? undefined : routeId} update={setPetition} saving={busy}
        onSave={editing ? approved => update({ type: "save", petition, approved }) : undefined} />
    </>;
  }

  return (
    <div className="history-controls review-card">
      <button type="button" className="back" onClick={close}>← {t.backToList}</button>
      <h2 tabIndex={-1} ref={heading}>{record.petition.subject || t.untitled}</h2>
      <p><strong>{t.status[record.status]}</strong></p>
      {record.submission && <p>{demo ? t.simulated : t.reported} · {t.methods[record.submission.method]}</p>}
      {record.submission && !demo && <p>{t.userReported}</p>}
      {reminderDue(record, today) && <p className="demo-banner" role="status">{t.due}</p>}
      <div className="actions">
        <button type="button" className="button secondary" onClick={() => setView("saved")}>{t.view}</button>
        {!record.submission && <button type="button" className="button primary" disabled={busy} onClick={() => {
          setPetition(record.petition);
          setView("edit");
        }}>{t.edit}</button>}
        {record.submission && record.status !== "resolved" && <button type="button" className="button secondary"
          onClick={prepareFollowUp}>{t.followUp}</button>}
        {record.submission && !demo && <button type="button" className="button secondary"
          onClick={openReply}>{replyMessages[language].nav}</button>}
      </div>
      {record.status === "ready" && <ReportForm demo={demo} busy={busy} language={language} update={update} />}
      {record.submission && <TrackingForms record={record} busy={busy} language={language} update={update} />}
      <details className="history-section">
        <summary>{t.activity}</summary>
        <ol>
          {record.events.map((event, index) => <li key={index}>
            {new Date(event.at).toLocaleDateString(language)} · {t.status[event.status]} · {
              event.source === "simulation" ? t.demoEvent : event.source === "userReported" ? t.userEvent : t.local
            }{event.kind === "acknowledgement" && ` · ${t.ackEvent}`}
          </li>)}
        </ol>
      </details>
      <div className="history-section">
        {deleting ? <>
          <p id="delete-complaint-prompt">{t.deletePrompt}</p>
          <div className="actions">
            <button type="button" className="button secondary" aria-describedby="delete-complaint-prompt"
              disabled={busy} onClick={remove}>{t.confirmDelete}</button>
            <button type="button" className="button secondary" onClick={() => setDeleting(false)}>{t.cancel}</button>
          </div>
        </> : <button type="button" className="button secondary" disabled={busy} onClick={() => setDeleting(true)}>{t.delete}</button>}
      </div>
    </div>
  );
}

type TrackingProps = { busy: boolean; language: Language; update: (action: HistoryAction) => void };

function ReportForm({ demo, busy, language, update }: TrackingProps & { demo: boolean }) {
  const t = historyMessages[language];
  const [method, setMethod] = useState<Method | "">("");
  const [confirmed, setConfirmed] = useState(false);
  return (
    <form className="fields history-section" onSubmit={event => {
      event.preventDefault();
      if (method) update({ type: "report", method, confirmed });
    }}>
      <label>{t.method}
        <select required value={method} onChange={event => {
          setMethod(event.target.value as Method | "");
          setConfirmed(false);
        }}>
          <option value="">{t.chooseMethod}</option>
          {methods.map(item => <option key={item} value={item}>{t.methods[item]}</option>)}
        </select>
      </label>
      <label className="petition-reviewed"><input type="checkbox" required checked={confirmed}
        onChange={event => setConfirmed(event.target.checked)} />{demo ? t.confirmDemo : t.confirmSent}</label>
      <button className="button primary" disabled={!method || !confirmed || busy}>{demo ? t.simulate : t.submission}</button>
    </form>
  );
}

function TrackingForms({ record, language, busy, update }: TrackingProps & { record: ComplaintRecord }) {
  const t = historyMessages[language];
  const [reference, setReference] = useState(record.acknowledgement ?? "");
  const [confirmed, setConfirmed] = useState(false);
  const [date, setDate] = useState(record.reminder ?? "");
  const progress = transitions[record.status].filter(status => status === "inProgress" || status === "resolved" || status === "followUp");

  function acknowledge(event: FormEvent) {
    event.preventDefault();
    update({ type: "acknowledge", reference, confirmed });
  }

  return <>
    <form className="fields history-section" onSubmit={acknowledge}>
      <label>{t.acknowledgement}<input value={reference} maxLength={120} required onChange={event => {
        setReference(event.target.value);
        setConfirmed(false);
      }} /></label>
      {record.acknowledgement && record.mode === "personal" && <p>{t.ackNotice}</p>}
      <label className="petition-reviewed"><input type="checkbox" checked={confirmed} required
        onChange={event => setConfirmed(event.target.checked)} />{record.mode === "demo" ? t.confirmDemoAck : t.confirmAck}</label>
      <button className="button secondary" disabled={busy || !reference.trim() ||
        reference.trim() === record.acknowledgement || !confirmed}>{t.saveAck}</button>
    </form>
    {progress.length > 0 && <section className="history-section">
      <h3>{t.progress}</h3>
      <div className="actions">
        {progress.map(status => <button type="button" key={status} className="button secondary" disabled={busy}
          onClick={() => update({ type: "progress", status })}>{t.status[status]}</button>)}
      </div>
    </section>}
    {record.status !== "resolved" && <form className="fields history-section" onSubmit={event => {
      event.preventDefault();
      update({ type: "remind", date });
    }}>
      <label>{t.reminder}<input type="date" value={date} max="9999-12-31" required onChange={event => setDate(event.target.value)} /></label>
      <p>{t.reminderHint}</p>
      {record.reminder && <p>{formatPetitionDate(record.reminder, language)}</p>}
      <div className="actions">
        <button className="button secondary" disabled={busy || !date || date === record.reminder}>{t.saveReminder}</button>
        {record.reminder && <button type="button" className="button secondary" disabled={busy}
          onClick={() => update({ type: "remind", date: "" })}>{t.clearReminder}</button>}
      </div>
    </form>}
  </>;
}
