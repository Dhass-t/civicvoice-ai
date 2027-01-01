import {durationFact} from "./spoken-facts.ts";
import {municipalCandidate} from "./municipal.ts";
import type {Draft,Language} from "./draft";

export function formalComplaint(text:string, draft:Draft, language:Language) {
  // Discard a standalone jurisdiction label only after the municipal service is confirmed.
  let body=text;
  if (draft.service==="municipal" && municipalCandidate(draft.authority)) {
    const clauses=text.split(/[.!?;]\s*/);
    if (clauses.some(c=>municipalCandidate(c))) {
      body=clauses.filter(c=>c.trim() && !municipalCandidate(c)).join(". ")+".";
    }
  }
  if (language!=="ta-IN") return body;
  const colloquial=body.trim().replace(/[.!?]$/,"");
  const match=/^(?:எங்க தெருவுல\s+)?(.*?)தெருவிளக்கு\s+எரியல(?:ை)?\s*(.*?)$/u.exec(colloquial);
  if (match) {
    const durationText=(match[1]+" "+match[2]).trim();
    if (!durationText || durationFact(durationText)===draft.duration && draft.duration) {
      const elapsed=draft.duration.replace(/ஆண்டுகள்$/,"ஆண்டுகளாக");
      return ["குறிப்பிட்ட இடத்தில்",elapsed,"தெருவிளக்கு செயல்படவில்லை."].filter(Boolean).join(" ");
    }
  }
  return body.replace(/எங்க தெருவுல/g,"எங்கள் தெருவில்")
    .replace(/தெருவிளக்கு எரியல(?=[.,!?\s]|$)/g,"தெருவிளக்கு செயல்படவில்லை");
}
