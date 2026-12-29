"use client";

import { useEffect, useRef, useState } from "react";
import { categories, emptyDraft, fields, type Draft, type Language } from "../lib/draft";
import { messages } from "../lib/messages";
import { Capture, Microphone } from "./capture";
import { SpeechPlayback } from "./speech-playback";

type Screen = "home" | "language" | "capture" | "review" | "confirmed";

export function CitizenJourney() {
  const [screen, setScreen] = useState<Screen>("home");
  const [language, setLanguage] = useState<Language>("en-IN");
  const [selection, setSelection] = useState<Language>("en-IN");
  const [languageReturn, setLanguageReturn] = useState<Screen>("capture");
  const [resume, setResume] = useState<Screen>("capture");
  const [started, setStarted] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const t = messages[language];

  useEffect(() => {
    document.documentElement.lang = language;
    if (shouldFocus.current) heading.current?.focus();
  }, [screen, language]);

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
    if (screen !== "home" && screen !== "language") setResume(screen);
    go("home");
  }

  function update(field: keyof Draft, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }));
  }

  const title = screen === "home" ? t.hero : screen === "language" ? t.choose : t[screen];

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
                <button type="button" className="button primary" onClick={() => started ? go(resume) : chooseLanguage("capture")}>
                  {started ? t.resume : t.start} <span aria-hidden="true">↗</span>
                </button>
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
          <div className="journey">
            <button type="button" className="back" onClick={() => {
              if (screen === "language") go(started || languageReturn === "home" ? languageReturn : "home");
              else if (screen === "capture") home();
              else if (screen === "review") go("capture");
              else go("review");
            }}>← {t.back}</button>
            <h1 tabIndex={-1} ref={heading}>{title}</h1>
            {screen === "language" && (
              <form className="language-card" onSubmit={(event) => {
                event.preventDefault();
                setLanguage(selection);
                if (languageReturn === "capture") setStarted(true);
                go(languageReturn);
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
                <p className="lead">{t.captureHint}</p>
                <Capture key={language} language={language} draft={draft} update={update} onReview={() => go("review")} />
              </>
            )}
            {screen === "review" && <p className="lead">{t.reviewHint}</p>}
            {screen === "confirmed" && <p className="lead">{t.confirmedHint}</p>}
            {(screen === "review" || screen === "confirmed") && (
              <div className="review-card">
                <dl>{fields.map((field) => (
                  <div key={field}><dt>{t[field]}</dt><dd>{
                    field === "category" ? t.issues[categories.findIndex((category) => category === draft.category)] : draft[field]
                  }</dd></div>
                ))}</dl>
                <SpeechPlayback key={`${screen}-${language}`} language={language} readings={[{
                  id: "review",
                  label: t.listenComplaint,
                  text: fields.map((field) => {
                    const value = field === "category"
                      ? t.issues[categories.findIndex((category) => category === draft.category)]
                      : draft[field];
                    return `${t[field]}. ${value}.`;
                  }).join(" "),
                }]} />
                <div className="actions">
                  {screen === "review" && <button className="button primary" onClick={() => go("confirmed")}>{t.confirm}</button>}
                  <button className="button secondary" onClick={() => go("capture")}>{t.edit}</button>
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
