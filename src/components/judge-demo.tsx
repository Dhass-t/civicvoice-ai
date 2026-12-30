"use client";

import { useEffect, useRef, useState } from "react";
import { changeRecord, createRecord } from "../lib/complaint-history";
import { emptyDraft, type Language } from "../lib/draft";
import { historyMessages } from "../lib/history-messages";
import { createPetition } from "../lib/petition";
import { StreetScene } from "./street-scene";
import { PetitionPreview } from "./petition-preview";

const sample = {
  "en-IN": {
    title: "Guided demonstration",
    privacy: "This fictional complaint stays in this tab. You can review it, print a sample and simulate a submission.",
    description: "A streetlight at the fictional Model Lane playground has been out for three nights.",
    location: "Model Lane playground",
    district: "Chennai",
    action: "Please inspect and repair the streetlight.",
    review: "Confirm sample details and prepare petition",
    restart: "Restart demonstration",
    receipt: "Simulated receipt · DEMO-LIGHT-001",
  },
  "ta-IN": {
    title: "வழிகாட்டும் செயல்விளக்கம்",
    privacy: "இந்தக் கற்பனைப் புகார் இத்தாவலில் மட்டுமே இருக்கும். விவரங்களைச் சரிபார்த்து, மாதிரியை அச்சிட்டு, புகார் அளிப்பதைப் பயிற்சி செய்யலாம்.",
    description: "கற்பனையான மாதிரித் தெரு விளையாட்டு மைதானத்தில் ஒரு தெருவிளக்கு மூன்று இரவுகளாக எரியவில்லை.",
    location: "மாதிரித் தெரு விளையாட்டு மைதானம்",
    district: "சென்னை",
    action: "தெருவிளக்கை ஆய்வு செய்து சரிசெய்யவும்.",
    review: "மாதிரி விவரங்களை உறுதிப்படுத்தி மனுவைத் தயாரிக்கவும்",
    restart: "செயல்விளக்கத்தை மீண்டும் தொடங்கவும்",
    receipt: "பயிற்சிப் பதிவு எண் · DEMO-LIGHT-001",
  },
};

export function JudgeDemo() {
  const [language, setLanguage] = useState<Language>("en-IN");
  const [stage, setStage] = useState<"review" | "petition" | "submitted">("review");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const [corrected, setCorrected] = useState(false);
  const tamil = language === "ta-IN";
  const original = sample[language];
  const copy = corrected ? {
    ...original,
    location: tamil ? "மாதிரித் தெரு பள்ளி வாசல்" : "Model Lane school gate",
    description: tamil ? "மாதிரித் தெரு பள்ளி வாசலில் தெருவிளக்கு மூன்று இரவுகளாக எரியவில்லை."
      : "A streetlight at the fictional Model Lane school gate has been out for three nights.",
  } : original;
  const steps = tamil ? ["விவரங்கள்", "மனு", "பயிற்சிப் பதிவு"] : ["Check facts", "Petition", "Receipt"];
  const current = ["review", "petition", "submitted"].indexOf(stage);
  const t = historyMessages[language];

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [stage, language]);

  function show(next: typeof stage) {
    moved.current = true;
    setStage(next);
  }

  const petition = createPetition({
    phase: "confirmed", skipped: [],
    draft: { ...emptyDraft, category: "lights", description: copy.description, location: copy.location,
      district: copy.district, action: copy.action },
  }, language, "");
  if (!petition) return null;

  function simulate() {
    if (!petition) return;
    const record = createRecord("DEMO-LIGHT-001", { mode: "demo", language, routeId: "", petition }, true, 0);
    if (changeRecord(record, { type: "report", method: "paper", confirmed: true }, 1)) show("submitted");
  }

  return <main className="shell guided-demo" lang={language}>
    <div className="journey petition-journey">
      <div className="petition-controls">
        <div className="tour-top"><strong>CivicVoice AI</strong><nav aria-label={language === "ta-IN" ? "மொழி" : "Language"}>
          <button type="button" aria-pressed={language === "en-IN"} onClick={() => { setLanguage("en-IN"); show("review"); }}>English</button>
          <button type="button" lang="ta-IN" aria-pressed={language === "ta-IN"} onClick={() => { setLanguage("ta-IN"); show("review"); }}>தமிழ்</button>
        </nav></div>
        <ol className="tour-steps">{steps.map((step,i) =>
          <li key={step} aria-current={current === i ? "step" : undefined}>{i+1} · {step}</li>)}</ol>
        <h1 ref={heading} tabIndex={-1}>{stage === "submitted" ? copy.receipt : copy.title}</h1>
        <p className="lead">{copy.privacy}</p>
        <p className="demo-banner">{t.demoNotice}</p>
        {stage === "review" && <div className="review-card sample-grid">
          <StreetScene />
          <div>
            <p>{copy.description}</p>
            <p className="sample-address" aria-live="polite">{copy.location} · {copy.district}</p>
            <button type="button" className="button secondary" onClick={() => setCorrected(!corrected)}>
              {corrected ? (tamil ? "மைதானத்திற்கு மாற்றவும்" : "Restore playground") :
                (tamil ? "பள்ளி வாசலுக்கு மாற்றவும்" : "Correct to school gate")}
            </button>
            <p>{copy.action}</p>
          </div>
          <div className="actions"><button className="button primary" type="button" onClick={() => show("petition")}>{copy.review}</button></div>
        </div>}
      </div>
      {stage !== "review" && <PetitionPreview key={language} language={language} petition={petition} readOnly initiallyApproved demo />}
      {stage !== "review" && <div className="actions petition-controls">
        {stage === "petition" && <button className="button primary" type="button" onClick={simulate}>{t.simulate}</button>}
        <button className="button secondary" type="button" onClick={() => { setCorrected(false); show("review"); }}>{copy.restart}</button>
      </div>}
    </div>
  </main>;
}
