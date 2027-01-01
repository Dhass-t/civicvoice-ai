import { formalComplaint } from "./petition-prose.ts";
import { unclearDuration, reviewedNarrative } from "./spoken-facts.ts";
import { route } from "./routing.ts";
import { municipalCandidate } from "./municipal.ts";
import { validLocation } from "./location.ts";
import type { Conversation, Language } from "./draft";

export const petitionFields = [
  "sender", "recipient", "date", "subject", "description", "location", "district",
  "duration", "action", "reference", "evidence",
] as const;

export type PetitionField = typeof petitionFields[number];
export type Petition = Record<PetitionField, string>;

// A channel is verified against the reviewed facts, not arbitrary edits to the letter.
export function retainedRoute(routeId: string, original: Petition | undefined, current: Petition) {
  const fields = ["location", "district", "recipient", "subject", "description", "action"] as const;
  return original && fields.every(field => original[field] === current[field]) ? routeId : "";
}

const subjects: Record<Language, Record<string, string>> = {
  "en-IN": {
    water: "Petition regarding drinking water supply",
    lights: "Petition regarding street lighting",
    roads: "Petition regarding road maintenance",
    garbage: "Petition regarding garbage collection",
    drainage: "Petition regarding drainage",
  },
  "ta-IN": {
    water: "குடிநீர் விநியோகம் தொடர்பான மனு",
    lights: "தெருவிளக்குகள் தொடர்பான மனு",
    roads: "சாலைப் பராமரிப்பு தொடர்பான மனு",
    garbage: "குப்பை சேகரிப்பு தொடர்பான மனு",
    drainage: "வடிகால் தொடர்பான மனு",
  },
};

export function createPetition(conversation: Conversation, language: Language, date: string): Petition | undefined {
  if (conversation.phase !== "confirmed") return;
  const { authority, category, description, location, district, duration, action, reference } = conversation.draft;
  const office = route(conversation, date);
  const sender = [conversation.draft.name, conversation.draft.address].filter(Boolean).join("\n");
  const municipality = municipalCandidate(authority);
  const narrative = (conversation.draft.name || conversation.draft.address || duration) ? reviewedNarrative(description,duration) : description;
  const body = formalComplaint(narrative,conversation.draft,language);
  return {
    sender,
    recipient: office?.paper ? office.paper[language === "ta-IN" ? "ta" : "en"] : municipality ? "" : authority,
    date,
    subject: Object.hasOwn(subjects[language], category) ? [subjects[language][category], ...(sender && action && action.length <= 100 ? [action] : [])].join(" · ")
      : language === "ta-IN" ? "பொதுச் சேவை தொடர்பான மனு" : "Petition regarding a civic service",
    description: body,
    location,
    district,
    duration,
    action,
    reference,
    evidence: conversation.draft.enclosures ?? "",
  };
}

export function petitionDate(today: Date) {
  return [today.getFullYear(), today.getMonth() + 1, today.getDate()]
    .map((value, index) => String(value).padStart(index === 0 ? 4 : 2, "0")).join("-");
}

export function formatPetitionDate(value: string, language: Language) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(value + "T00:00:00Z");
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) return "";
  return new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(date);
}

export function evidenceItems(text: string) {
  return text.split(/\r?\n/).map(item => item.trim()).filter(Boolean);
}

export function canApprovePetition(petition: Petition, reviewed: boolean, playing: boolean, purpose: "complaint" | "reply" = "complaint") {
  return reviewed && !playing && !unclearDuration(petition.duration) && (purpose === "reply" || validLocation(petition.location))
    && Boolean(petition.subject.trim() && petition.description.trim())
    && (!petition.date || Boolean(formatPetitionDate(petition.date, "en-IN")));
}
