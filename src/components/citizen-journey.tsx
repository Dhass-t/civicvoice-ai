"use client";

import { useEffect, useRef, useState } from "react";
import { advance, categories, classify, initial, services, fields, type Conversation, type Event, type Field, type Language } from "../lib/draft";
import { jurisdiction, route } from "../lib/routing";
import { messages } from "../lib/messages";
import { createPetition, petitionDate, retainedRoute, type Petition } from "../lib/petition";
import { petitionMessages } from "../lib/petition-messages";
import { saveNewComplaint } from "../lib/complaint-store";
import { historyMessages } from "../lib/history-messages";
import { replyMessages } from "../lib/reply-messages";
import { Capture, Microphone } from "./capture";
import { ComplaintHistory } from "./complaint-history";
import { PetitionPreview } from "./petition-preview";
import { ReplyAssistant } from "./reply-assistant";
import { SpeechPlayback } from "./speech-playback";

type Screen = "home" | "language" | "capture" | "review" | "confirmed" | "petition" | "history" | "demo" | "reply";

export function CitizenJourney() {
  const [screen, setScreen] = useState<Screen>("home");
  const [language, setLanguage] = useState<Language>("en-IN");
  const [selection, setSelection] = useState<Language>("en-IN");
  const [languageReturn, setLanguageReturn] = useState<Screen>("capture");
  const [resume, setResume] = useState<Screen>("capture");
  const [replyReturn, setReplyReturn] = useState<Screen>("home");
  const [started, setStarted] = useState(false);
  const [conversation, setConversation] = useState<Conversation>(initial);
  const [history, setHistory] = useState<{conversation: Conversation; value: string}[]>([]);
  const [value, setValue] = useState("");
  const [petitions, setPetitions] = useState<Partial<Record<Language, Petition>>>({});
  const [savedId, setSavedId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const { draft } = conversation;
  const field = conversation.phase === "ask" ? conversation.field : "description";
  const destination = route(conversation);
  const area = jurisdiction(draft);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const t = messages[language];
  const petition = petitions[language];
  const petitionRoute = petition
    ? retainedRoute(destination?.id ?? "", createPetition(conversation, language, petition.date), petition)
    : "";
  const petitionText = petitionMessages[language];
  const tracking = historyMessages[language];
  const reply = replyMessages[language];

  useEffect(() => {
    document.documentElement.lang = language;
    if (shouldFocus.current) heading.current?.focus();
  }, [screen, language, field]);

  function go(next: Screen) {
    shouldFocus.current = true;
    setScreen(next);
  }

  function chooseLanguage(backTo: Screen) {
    setSelection(language);
    setLanguageReturn(backTo);
    go("language");
  }

  function home() {
    if (["capture", "review", "confirmed", "petition"].includes(screen)) setResume(screen);
    go("home");
  }

  function openReply(recordId?: string) {
    if (screen === "reply") return;
    if (recordId) setSavedId(recordId);
    if (["capture", "review", "confirmed", "petition"].includes(screen)) setResume(screen);
    setReplyReturn(screen === "language" ? "home" : screen);
    go("reply");
  }

  function show(next: Conversation) {
    setPetitions({});
    setConversation(next);
    setValue(next.phase === "ask" ? next.draft[next.field] : "");
    go(next.phase === "ask" ? "capture" : next.phase);
  }
  function preparePetition(locale: Language) {
    if (!petitions[locale]) {
      const prepared = createPetition(conversation, locale, petitionDate(new Date()));
      if (prepared) setPetitions(current => ({ ...current, [locale]: prepared }));
    }
    go("petition");
  }
  async function savePetition(approved: boolean) {
    if (!petition || saving || conversation.phase !== "confirmed") return;
    setSaveError(false);
    setSaving(true);
    try {
      const record = await saveNewComplaint({
        mode: "personal", language, routeId: petitionRoute, petition,
      }, approved);
      setSavedId(record.id);
      setConversation(initial);
      setPetitions({});
      setValue("");
      setHistory([]);
      setStarted(false);
      setResume("capture");
      go("history");
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }
  function dispatch(event: Event) {
    const next = advance(conversation, event);
    if (next === conversation) return;
    setHistory(event.type === "confirm" ? [] : [...history, {conversation, value}]);
    show(next);
  }
  function answer(value: string) {
    dispatch({type: "answer", value});
  }
  function display(key: Field, input: string) {
    if (!input) return t.blank;
    if (key === "category") return t.issues[categories.indexOf(input)];
    if (key === "service") return t.operators[input];
    return input;
  }
  const options = field === "category" ? categories : field === "service" ? services(draft.category) : [];
  const matches = classify(draft.description).matches;
  const hint = field === "description" ? (draft.description ? t.resetHint : t.captureHint)
    : field === "category" ? (matches.length > 1 ? t.ambiguous : matches.length ? "" : t.unsupported) : "";
  const visible = fields.filter(key => key !== "service" || (area !== "unsupported" && services(draft.category).length));
  const historyScreen = screen === "history" || screen === "demo";
  const title = screen === "capture" && field !== "description" ? t[field] : screen === "home" ? t.hero
    : screen === "language" ? t.choose : screen === "petition" ? petitionText.title
    : historyScreen ? tracking[screen] : screen === "reply" ? reply.title : t[screen];

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="site-header">
        <div className="shell header-inner">
          <button type="button" className="brand" onClick={home}>
            <span className="brand-mark"><Microphone /></span>
            CivicVoice <span className="brand-ai">AI</span>
          </button>
          <nav aria-label={t.nav}>
            <button type="button" onClick={home} aria-current={screen === "home" ? "page" : undefined}>{t.home}</button>
            <button type="button" onClick={() => {
              if (["capture", "review", "confirmed", "petition"].includes(screen)) setResume(screen);
              setSavedId("");
              go("history");
            }}
              aria-current={screen === "history" ? "page" : undefined}>{tracking.history}</button>
            <button type="button" onClick={() => openReply()}
              aria-current={screen === "reply" ? "page" : undefined}>{reply.nav}</button>
            <button type="button" onClick={() => { if (screen !== "language") chooseLanguage(screen); }}
              aria-current={screen === "language" ? "page" : undefined}>{t.language}</button>
          </nav>
        </div>
      </header>
      <main className="shell" id="main" tabIndex={-1}>
        {screen === "home" ? (
          <>
            <div className="hero">
              <div>
                <p className="eyebrow">{t.eyebrow}</p>
                <h1 tabIndex={-1} ref={heading}>{title}</h1>
                <p className="hero-intro">{t.intro}</p>
                <button type="button" className="button primary" onClick={() => {
                  if (!started) chooseLanguage("capture");
                  else if (resume === "petition") preparePetition(language);
                  else go(resume);
                }}>
                  {started ? t.resume : t.start} <span aria-hidden="true">↗</span>
                </button>
                <button type="button" className="button secondary demo-entry" onClick={() => go("demo")}>{tracking.demo}</button>
              </div>
              <div className="hero-panel">
                <span className="mic-disc"><Microphone /></span>
                <h2>{t.panelTitle}</h2>
                <p>{t.panelText}</p>
              </div>
            </div>
            <section className="coverage" aria-labelledby="coverage-title">
              <h2 id="coverage-title">{t.coverage}</h2>
              <ul>{t.issues.slice(0, -1).map((issue) => <li key={issue}>{issue}</li>)}</ul>
            </section>
          </>
        ) : (
          <div className={screen === "reply" ? "journey petition-journey reply-journey"
            : screen === "petition" || historyScreen ? "journey petition-journey" : "journey"}>
            <button type="button" className="back" onClick={() => {
              if (screen === "language") go(started || languageReturn !== "capture" ? languageReturn : "home");
              else if (screen === "reply") go(replyReturn);
              else if (historyScreen) home();
              else if (screen === "petition") go("confirmed");
              else if (screen === "confirmed") show({ ...conversation, phase: "review" });
              else if (history.length) {
                const previous = history[history.length-1]; show(previous.conversation); setValue(previous.value);
                setHistory(history.slice(0,-1));
              } else if (screen === "review") dispatch({type:"edit", field:"description"});
              else home();
            }}>← {t.back}</button>
            <h1 tabIndex={-1} ref={heading}>{title}</h1>
            {historyScreen && <ComplaintHistory key={`${screen}-${savedId}`} language={language}
              mode={screen === "demo" ? "demo" : "personal"} initialId={screen === "history" ? savedId : ""}
              openReply={openReply} />}
            {screen === "reply" && <ReplyAssistant language={language} />}
            {screen === "language" && (
              <form className="language-card" onSubmit={(event) => {
                event.preventDefault();
                setLanguage(selection);
                if (languageReturn === "capture") setStarted(true);
                if (languageReturn === "petition") preparePetition(selection);
                else go(languageReturn);
              }}>
                <p>{t.languageHint}</p>
                <fieldset>
                  <legend className="sr-only">{t.choose}</legend>
                  {([["ta-IN", "தமிழ்"], ["en-IN", "English"]] as const).map(([locale, label]) => (
                    <label className="choice" key={locale} lang={locale}>
                      <input type="radio" name="language" checked={selection === locale}
                        onChange={() => setSelection(locale)} /> {label}
                    </label>
                  ))}
                </fieldset>
                <button className="button primary">{t.next}</button>
              </form>
            )}
            {screen === "capture" && (
              <>
                {hint && <p className="lead">{hint}</p>}
                {options.length ? <div className="fields">
                  {options.map(option => <button className="button secondary" key={option}
                    onClick={() => answer(option)}>{display(field, option)}</button>)}
                  {field === "service" && <button className="button secondary" onClick={() => answer("")}>{t.unknown}</button>}
                  <SpeechPlayback key={field + language} language={language} readings={[{id:"question",label:t.listenInstructions,
                    text:[title,hint,...options.map(option => display(field,option))].join(". ")}]} />
                </div> : <Capture key={field + language} language={language} field={field}
                  prompt={title + ". " + hint} value={value} update={setValue} answer={answer} />}
              </>
            )}
            {screen === "review" && <p className="lead">{t.reviewHint}</p>}
            {screen === "confirmed" && <p className="lead">{t.confirmedHint}</p>}
            {screen === "petition" && petition && <>
              {saveError && <p role="alert" className="error">{tracking.saveFailed}</p>}
              <PetitionPreview key={language} language={language} petition={petition} routeId={petitionRoute}
                saving={saving} onSave={savePetition}
                update={value => setPetitions(current => ({ ...current, [language]: value }))} />
            </>}
            {(screen === "review" || screen === "confirmed") && (
              <div className="review-card">
                {screen === "confirmed" && <section className="voice-panel">
                  {destination ? <>
                    <p>{destination.id === "general" ? t.general : t.contact}</p>
                    <strong>{language === "ta-IN" ? destination.ta : destination.name} · {destination.phone}</strong>
                    <p><a className="button secondary" href={destination.source} target="_blank" rel="noreferrer">{t.source}</a></p>
                  </> : <p role="status">{area === "unsupported" ? t.unsupportedArea :
                    area === "missing" ? t.missingArea : area === "unknown" ? t.unknownArea : t.expired}</p>}
                </section>}
                <dl>{visible.map(key => (
                  <div key={key}><dt>{t[key]}</dt><dd>{display(key,draft[key])}</dd>
                    <button className="back" aria-label={t.edit + " · " + t[key]}
                      onClick={() => dispatch({type:"edit", field:key})}>{t.edit}</button>
                  </div>
                ))}</dl>
                <SpeechPlayback key={`${screen}-${language}`} language={language} readings={[{
                  id: "review",
                  label: t.listenComplaint,
                  text: visible.map(key => t[key] + ". " + display(key,draft[key])).join(". "),
                }]} />
                <div className="actions">
                  {screen === "review"
                    ? <button className="button primary" onClick={() => dispatch({type:"confirm"})}>{t.confirm}</button>
                    : <button className="button primary" onClick={() => preparePetition(language)}>{petitionText.create}</button>}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <footer className="shell site-footer"><span>CivicVoice AI</span><div>{t.independent}<p>{t.privacy}</p></div></footer>
    </>
  );
}
