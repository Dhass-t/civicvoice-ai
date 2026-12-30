export type Language = "en-IN" | "ta-IN";
const signals = {
  water: /\b(?:drinking water|water supply|tap water|no water(?!\s+(?:in|from|inside)\s+(?:(?:the|a|this)\s+)?vending machine\b)|(?:public|municipal) standpipes?|water (?:varala|varla|illa)|kudineer|thanni(?:r)? (?:varala|illa)|thanneer)\b|குடி\s*நீர்|தண்ணீர்|தண்ணி வர|குழாய் நீர்/i,
  lights: /\b(?:street[ -]?(?:lights?|lamps?)|theru (?:vilakku|lights?)|lamp post)\b|தெரு\s*விளக்|தெரு\s*லைட்|விளக்குக் கம்பம்/i,
  roads: /\b(?:pot[ -]?holes?|(?:broken|damaged|bad|repair the) roads?|road (?:has cracks|is broken|repair|damage[d]?|broken|is damaged|mosam|la kuzhi)|(?:asphalt|tarmac) (?:is (?:peeling|crumbling)|has (?:sunk|cracked))|salai pazhuthu)\b|சாலை.{0,18}(?:pothole|குழி|பள்ளம்|சேத|மோச|பழுது|சீரமை)|ரோடு.{0,15}(?:குண்டு|குழி|மோச)|குண்டும் குழியும்/i,
  garbage: /\b(?:garbage|rubbish|trash|waste collection|dustbins?|kupp(?:ai|a|ei))\b|குப்பை|திடக்கழிவு|கழிவுத்?\s*தொட்டி/i,
  drainage: /\b(?:drains?|drainage|sewage|sewer(?:age|s)?|(?:rainwater|runoff) channels?|wastewater manholes?|sakkadai|saakkadai|kalivu neer)\b|வடிகால்|சாக்கடை|கழிவு\s*நீர்|மழைநீர்|டிரைனேஜ்/i,
};
export const categories = [...Object.keys(signals), "unsure"];
export const fields = ["description", "category", "location", "district", "authority", "service", "duration", "reference", "action"] as const;
export type Field = typeof fields[number];
export type Draft = Record<Field, string>;
export const emptyDraft: Draft = {
  description: "", category: "", location: "", district: "", authority: "",
  service: "", duration: "", reference: "", action: "",
};
export function missingFields(draft: Draft) {
  return (["description", "location", "category"] as const).filter(field => !draft[field].trim());
}

export function classify(text: string) {
  const matches = Object.entries(signals).filter(([, rule]) => rule.test(text.normalize())).map(([key]) => key);
  return { matches, outcome: matches.length > 1 ? "ambiguous" : matches[0] ?? "unsupported" };
}

// Extract only explicit spans. Multiple conflicting mentions need a follow-up.
function span(text: string, pattern: RegExp) {
  const values = new Set(Array.from(text.matchAll(pattern), m => m[1].trim()));
  return values.size === 1 ? [...values][0] : "";
}

function locationFrom(text: string) {
  if (/(?:\blocation|இடம்)\s*[:\-]/iu.test(text)) {
    return span(text, /(?:\blocation|இடம்)\s*[:\-]\s*([^,.;!?\n]{2,100})(?=[,.;!?\n]|$)/giu);
  }
  const temporal = /^(?:(?:the |last |this |next )?(?:morning|afternoon|evening|night|noon|midnight|dawn|dusk|weekend|\p{N}+\s+(?:hours?|days?|weeks?))|(?:the )?last (?:hour|day|week|month)|(?:mon|tues|wednes|thurs|fri|satur|sun)day(?:\s+(?:morning|afternoon|evening|night))?|\d{1,2}(?::\d{2})?\s*(?:am|pm))$/iu;
  const candidates = [...text.matchAll(/\b(?:at|near|on|in)\s+([^,.;!?\n]{2,100}?)(?=\s+(?:for|since|in|at|has|is|was|with|please|streetlights?|garbage|potholes?|drainage|no water)\b|[,.;!?\n]|$)/giu)]
    .map(match => match[1].trim()
      .replace(/\s+on\s+(?:mon|tues|wednes|thurs|fri|satur|sun)day(?:\s+(?:morning|afternoon|evening|night))?$/i, "")
      .replace(/^(\d{1,2}(?::\d{2})?\s*(?:am|pm))\s+(?:yesterday|today|tomorrow)$/i, "$1"))
    .filter(value => !temporal.test(value.replace(/\s+(?:yesterday|today|tomorrow)$/i, '')) &&
      !/^(?:(?:a|the|this)\s+)?vending machine$/i.test(value) && !/district|மாவட்ட|corporation|^a row$/i.test(value));
  const distinct = new Set(candidates);
  if (distinct.size) return distinct.size === 1 ? candidates[0] : "";
  return span(text, /([\p{L}\p{M}\d]+(?:\s+[\p{L}\p{M}\d]+)?\s+(?:நகரில்|(?:தெரு|நகர்|சாலை|ரோடு|road|street|nagar)(?=வில்|யில்|ல்|இல்| la\b| அருகில்)))/giu);
}

export function extract(raw: string): Draft {
  const text = raw.trim().normalize();
  const { matches } = classify(text);
  const labelledDistrict = span(text, /(?:district|மாவட்டம்)\s*:\s*([\p{L}\p{M}]+)/giu);
  const district = span(text, /([\p{L}\p{M}]+)\s+(?:district\b|மாவட்ட)(?!\s*:|ம்\s*:)/giu);
  return {
    ...emptyDraft, description: raw.trim(), category: matches.length === 1 ? matches[0] : "",
    location: locationFrom(text),
    district: labelledDistrict && district && district !== labelledDistrict ? "" : labelledDistrict || district,
    authority: span(text, /(\bGreater Chennai Corporation\b|\bChennai Corporation\b|\bGCC\b|பெருநகர சென்னை மாநகராட்சி|[\p{L}\p{M}]+ மாநகராட்சி|[\p{L}\p{M}]+ (?:municipality|panchayat|corporation))/giu),
    duration: span(text, /((?:\d+|one|two|three|four|five|oru|rendu|moonu|ஒரு|இரண்டு|மூன்று|நான்கு|ஐந்து)\s*(?:days?\b|weeks?\b|months?\b|hours?\b|naal|நாட்களாக|நாட்கள்|நாள்|வாரமாக|மாதமாக)|since (?:yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|நேற்று முதல்)/giu),
    reference: span(text, /(?:complaint\s*(?:no\.?|number|id|#|ref(?:erence)?)|reference|ref\b|புகார்\s*எண்)\s*[:#-]?\s*((?=[A-Z0-9/-]*\d)[A-Z0-9]+(?:[/-][A-Z0-9]+)*)/gi),
    action: span(text, /(?:please\s+|action\s*:\s*|தயவுசெய்து\s*|கோரிக்கை\s*:\s*)([^.!?;\n]+)/giu) ||
      span(text, /(?:^|[.!?;]\s*)((?:repair|fix|restore|clear|remove|collect|replace)\s+[^.!?;\n]+|[^.!?;\n]{1,80}வேண்டும்)/giu),
  };
}

export function services(category: string) {
  if (category === "drainage") return ["storm", "sewer"];
  if (category === "water") return ["metro"];
  return Object.hasOwn(signals, category) ? ["gcc"] : [];
}

type Base = { draft: Draft; skipped: Field[] };
export type Conversation = Base & (
  | { phase: "ask"; field: Field }
  | { phase: "review" | "confirmed" }
);
export const initial: Conversation = { phase: "ask", field: "description", draft: emptyDraft, skipped: [] };
export type Event = { type: "answer"; value: string } | { type: "edit"; field: Field } | { type: "confirm" };

export function advance(state: Conversation, event: Event): Conversation {
  if (event.type === "edit") return { ...state, phase: "ask", field: event.field };
  if (event.type === "confirm") return state.phase === "review" ? { ...state, phase: "confirmed" } : state;
  if (state.phase !== "ask") return state;
  const field = state.field;
  const value = event.value.trim();
  if (!value && (field === "description" || field === "location")) return state;
  if (field === "category" && !categories.includes(value)) return state;
  if (field === "service" && value && !services(state.draft.category).includes(value)) return state;
  let draft = { ...state.draft, [field]: value };
  let skipped = state.skipped.filter(key => key !== field);
  if (!value) skipped.push(field);
  if (field === "description" && value !== state.draft.description) {
    draft = extract(value);
    skipped = [];
  }
  if (["category", "district", "authority", "location"].includes(field) && value !== state.draft[field]) {
    draft.service = "";
    skipped = skipped.filter(key => key !== "service");
  }
  const next = fields.find(key => !draft[key] && !skipped.includes(key) &&
    (key !== "service" || services(draft.category).length > 0));
  return next ? { phase: "ask", field: next, draft, skipped } : { phase: "review", draft, skipped };
}
