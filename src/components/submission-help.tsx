"use client";

import { useState } from "react";
import type { Language } from "../lib/draft";
import { historyMessages } from "../lib/history-messages";
import type { Petition } from "../lib/petition";
import { handoff, jurisdiction } from "../lib/routing";
import { complaintEmail, composerUrl } from "../lib/submission";

export function SubmissionHelp({ language, petition, routeId, demo, print }: {
  language: Language;
  petition: Petition;
  routeId: string;
  demo: boolean;
  print: () => void;
}) {
  const t = historyMessages[language];
  // Recheck older saved petitions before exposing their stored channel.
  const area = jurisdiction({ ...petition, authority: petition.recipient });
  const channel = area === "supported" ? handoff(routeId) : undefined;
  const [email, setEmail] = useState<ReturnType<typeof complaintEmail>>();
  const [open, setOpen] = useState(false);
  const recipient = demo ? "practice@example.invalid" : channel?.email?.address;
  const link = !demo && recipient && email ? composerUrl(recipient, email.subject, email.body) : undefined;
  const instructions = {
    gcc: t.gcc, metro: t.metro, general: t.general,
    melur: language === "ta-IN" ? "அலுவலகத் தொடர்பு விவரங்களைப் பார்க்கவும்." : "See the municipal office contact details.",
  };
  const portal = channel?.department.portal;
  const paper = channel?.department.paper;

  return (
    <section className="review-card handoff" aria-label={t.preparation}>
      <h2>{t.preparation}</h2>
      {demo ? <section>
        <h3>{t.portal}</h3>
        <p>{t.demoPortal}</p>
        <p>{t.general}</p>
      </section> : portal && channel ? <section>
        <h3>{t.portal} · {language === "ta-IN" ? channel.department.ta : channel.department.name}</h3>
        <p>{instructions[channel.department.id as keyof typeof instructions]}</p>
        <div className="actions">
          <a className="button secondary" href={portal.url} target="_blank" rel="noreferrer">{t.openPortal}</a>
          <a className="button secondary" href={portal.source} target="_blank" rel="noreferrer">{t.directorySource}</a>
        </div>
      </section> : <p>{t.noRoute}</p>}
      {recipient && <section>
        <h3>{t.email}</h3>
        {!demo && channel?.email && <>
          <p>{language === "ta-IN" ? channel.email.ta : channel.email.name}. {t.emailScope}</p>
          <a href={channel.email.source} target="_blank" rel="noreferrer">{t.directorySource}</a>
        </>}
        <p><strong>{demo ? t.demoTo : t.emailTo}</strong> · {recipient}</p>
        <button type="button" className="button secondary" aria-expanded={open} onClick={() => {
          if (!email) setEmail(complaintEmail(petition, language, demo));
          setOpen(!open);
        }}>
          {t.openComposer}
        </button>
        {email && open && <div className="fields email-fields">
          <label>{t.emailSubject}<input value={email.subject} onChange={event => setEmail({ ...email, subject: event.target.value })} /></label>
          <label>{t.emailBody}<textarea rows={7} value={email.body} onChange={event => setEmail({ ...email, body: event.target.value })} /></label>
          <p>{t.attachment}</p>
          <p>{t.emailNotice}</p>
          {link && <a className="button secondary" href={link} referrerPolicy="no-referrer">{t.launchEmail}</a>}
          {!demo && !link && <p>{t.emailLong}</p>}
        </div>}
      </section>}
      <section>
        <h3>{t.paper}</h3>
        <p>{t.paperHint}</p>
        {paper && !demo ? <>
          <p>{language === "ta-IN" ? paper.ta : paper.en}</p>
          <a href={paper.source} target="_blank" rel="noreferrer">{t.directorySource}</a>
        </> : <p>{t.noPaper}</p>}
        <div className="actions">
          <button type="button" className="button secondary" onClick={print}>
            {language === "ta-IN" ? "காகித நகலை அச்சிடவும்" : "Print paper copy"}
          </button>
        </div>
      </section>
    </section>
  );
}
