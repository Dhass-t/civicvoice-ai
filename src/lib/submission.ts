import type { Language } from "./draft";
import { evidenceItems, type Petition } from "./petition.ts";
import { petitionMessages } from "./petition-messages.ts";

export function complaintEmail(petition: Petition, language: Language, demo = false) {
  const t = petitionMessages[language];
  const fields = (["location", "district", "duration", "action", "reference"] as const)
    .filter(field => petition[field].trim()).map(field => `${t[field]}: ${petition[field]}`);
  const evidence = evidenceItems(petition.evidence);
  const listed = evidence.length ? `${t.evidence}:\n${evidence.map(item => `- ${item}`).join("\n")}` : "";
  const label = language === "ta-IN" ? "செயல்விளக்கம்" : "DEMONSTRATION";
  return {
    subject: (demo ? `[${label}] ` : "") + petition.subject.replace(/[\x00-\x1F\x7F]/g, " ").trim(),
    body: [demo ? label : "", petition.date, petition.recipient, t.salutation, petition.subject, petition.description, ...fields, listed, t.closing, petition.sender]
      .filter(part => part.trim()).join("\n\n"),
  };
}

export function composerUrl(recipient: string, subject: string, body: string) {
  if (!/^[a-z0-9][a-z0-9._-]*@[a-z0-9.-]+\.[a-z]{2,}$/i.test(recipient)) return;
  const safeSubject = subject.replace(/[\x00-\x1F\x7F]/g, " ").toWellFormed();
  const safeBody = body.replace(/\r\n?|\n/g, "\r\n").toWellFormed();
  const url = `mailto:${recipient}?subject=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(safeBody)}`;
  // Keep longer content available in the in-app composer for manual copy.
  if (url.length <= 2_000) return url;
}
