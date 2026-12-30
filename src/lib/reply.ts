import type { Language } from "./draft";
import type { Petition } from "./petition";

export const replyTextLimit = 24_000;
export const replyFileLimit = 96_000;
const findingsLimit = 60;

export type ReplyError = "empty" | "tooLarge" | "unsupported" | "unreadable";
export type Finding = {
  kind: "reference" | "date" | "deadline" | "document" | "status" | "appeal" | "action";
  value: string;
  quote: string;
  ambiguous?: boolean;
};

export function validateReply(text: string): ReplyError | undefined {
  if (text.length > replyTextLimit) return "tooLarge";
  if (!text.trim()) return "empty";
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFD]/u.test(text)) return "unreadable";
}

export async function readReplyFile(file: Pick<File, "name" | "size" | "type" | "arrayBuffer">) {
  if (!/\.txt$/i.test(file.name) || (file.type && file.type.toLowerCase() !== "text/plain")) {
    return { error: "unsupported" } as const;
  }
  if (file.size > replyFileLimit) return { error: "tooLarge" } as const;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    if (/^\s*(?:%PDF-|\{\\rtf)/i.test(text)) return { error: "unsupported" } as const;
    const error = validateReply(text);
    return error ? { error } : { text };
  } catch {
    return { error: "unreadable" } as const;
  }
}

const number = "[0-9௦-௯]";
const months = [
  "Jan(?:uary)?|ஜனவரி", "Feb(?:ruary)?|பிப்ரவரி", "Mar(?:ch)?|மார்ச்", "Apr(?:il)?|ஏப்ரல்",
  "May|மே", "Jun(?:e)?|ஜூன்", "Jul(?:y)?|ஜூலை", "Aug(?:ust)?|ஆகஸ்ட்",
  "Sep(?:t(?:ember)?)?|செப்டம்பர்", "Oct(?:ober)?|அக்டோபர்", "Nov(?:ember)?|நவம்பர்", "Dec(?:ember)?|டிசம்பர்",
];
const monthName = `(?:${months.join("|")})`;
const datePattern = new RegExp(
  `(?<![\\p{L}\\p{M}\\p{N}/-])(?:` +
  `(?<isoYear>${number}{4})-(?<isoMonth>${number}{2})-(?<isoDay>${number}{2})|` +
  `(?<first>${number}{1,2})(?<sep>[/.-])(?<second>${number}{1,2})\\k<sep>(?<year>${number}{4})|` +
  `(?<namedDay>${number}{1,2})(?:st|nd|rd|th)?[ \\t]+(?<month>${monthName})(?:\\.?[ \\t]+(?<namedYear>${number}{4}))?|` +
  `(?<leadingMonth>${monthName})\\.?[ \\t]+(?<trailingDay>${number}{1,2})(?:st|nd|rd|th)?(?:,?[ \\t]+(?<trailingYear>${number}{4}))?` +
  `)(?=$|[^\\p{L}\\p{M}\\p{N}/-]|க்குள்|க்குப்)`, "giu",
);

function integer(text: string) {
  return Number(text.replace(/[௦-௯]/gu, digit => String(digit.codePointAt(0)! - 0x0BE6)));
}

function calendarDate(day: number, month: number, year: number) {
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= days[month - 1];
}

function dates(text: string) {
  return Array.from(text.matchAll(datePattern)).flatMap(match => {
    const g = match.groups!;
    let valid = false;
    let ambiguous = false;
    if (g.isoYear) {
      valid = calendarDate(integer(g.isoDay), integer(g.isoMonth), integer(g.isoYear));
    } else if (g.year) {
      const first = integer(g.first);
      const second = integer(g.second);
      const year = integer(g.year);
      const dayFirst = calendarDate(first, second, year);
      const monthFirst = calendarDate(second, first, year);
      valid = dayFirst || monthFirst;
      ambiguous = dayFirst && monthFirst && first !== second;
    } else {
      const month = months.findIndex(pattern => new RegExp(`^(?:${pattern})$`, "iu").test(g.month ?? g.leadingMonth)) + 1;
      // A leap year allows February 29 to be displayed as written when the reply omits the year.
      valid = calendarDate(integer(g.namedDay ?? g.trailingDay), month, integer(g.namedYear ?? g.trailingYear ?? "2000"));
      ambiguous = !(g.namedYear || g.trailingYear);
    }
    return valid ? [{ value: match[0], index: match.index, ambiguous }] : [];
  });
}

const reference = /(?:\b(?:complaint|grievance|petition|acknowledg(?:e)?ment|file|letter)[ \t]+(?:no\.?|number|id|ref(?:erence)?\.?)|\b(?:ref\.?|reference)(?:[ \t]+(?:no\.?|number|id))?|(?:புகார்|மனு|குறிப்பு|பெறுகை|கோப்பு|கடித)\s*எண்)[ \t]*[:#–-]?[ \t]*((?=[\p{L}\p{M}\p{N}/._-]*\p{N})[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[/._-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*)/giu;
const negative = /\b(?:not|no need|no longer|waived|optional|cancelled|canceled|withdrawn|already (?:sent|received|provided|submitted)|(?:was|were) required)\b|வேண்டாம்|தேவையில்லை|தேவை இல்லை|அவசியமில்லை|விலக்கு/iu;
const documentRequest = /(?:^|\b(?:please|kindly)\s+|\byou\s+(?:must|are (?:asked|required|requested) to)\s+)(?:submit|provide|send|attach|upload|furnish|bring)\b|சமர்ப்பிக்கவும்|அளிக்கவும்|இணைக்கவும்|அனுப்பவும்|வழங்கவும்/iu;
const responseRequest = /(?:^|\b(?:please|kindly)\s+|\byou\s+(?:must|are (?:asked|required|requested) to)\s+)(?:reply|respond|file)\b|பதிலளிக்கவும்|பதில்\s*(?:அனுப்புங்கள்|தரவும்|அனுப்பவும்)/iu;
const rejection = /^(?:(?:your|the|this)\s+)?(?:complaint|grievance|petition|application|request)\s+(?:has been|was|is)\s+rejected(?:[.!]|$|\s+(?:because|due to|on)\b)|^(?:உங்கள்\s+)?(?:மனு|புகார்)\s+நிராகரிக்கப்பட்டது(?:[.!]|$)/iu;
const appealRequest = /(?:^|\b(?:please|kindly)\s+|\byou\s+(?:must|may|can|are required to)\s+)(?:(?:file|submit|lodge)\s+an?\s+)?appeal\b|மேல்முறையீடு செய்யவும்/iu;
const officeAction = /\b(?:we|(?:the|our) (?:office|department|team|officer|engineer))\s+(?:will|shall|must)\b|(?:எங்கள்|இந்த)\s*அலுவலகம்/iu;
const dueLabel = /(?:^\s*(?:deadline|due date|last date(?: for submission)?)[ \t]*(?::|is\b|[-–])\s*|(?:கடைசி நாள்|இறுதி நாள்|சமர்ப்பிக்க வேண்டிய தேதி)\s*[:–-]\s*)$/iu;
const duePrefix = /\b(?:by|before|no later than|on or before)\s*$/iu;
const tamilDue = /^\s*(?:தேதிக்குள்|க்குள்|க்குப்\s*முன்)/u;
const relativeDue = new RegExp(
  `\\bwithin[ \\t]+${number}{1,3}[ \\t]+(?:(?:working|business|calendar)[ \\t]+)?(?:days?|weeks?|months?|hours?)\\b|` +
  `${number}{1,3}[ \\t]*(?:(?:வேலை|பணி)[ \\t]*)?(?:நாட்களுக்குள்|நாளுக்குள்|மணிநேரத்திற்குள்|வாரங்களுக்குள்)`, "giu",
);
const documentHeading = /^(?:documents? (?:required|requested|to (?:submit|provide))|(?:required|requested) documents?|தேவையான ஆவணங்கள்|சமர்ப்பிக்க வேண்டிய ஆவணங்கள்)\s*:\s*/iu;
const listPlaceholder = /^(?:none|nil|n\/?a|as applicable|see (?:above|below|attachment|attached)|இல்லை|பொருந்தாது)[.!]?$|^no documents?\b/iu;
const bullet = /^(?:[-*•]|[0-9௦-௯]{1,2}[.)])\s+/u;
const documentName = /\b(?:proof of (?:address|residence|identity|ownership)|(?:address|residence|identity|ownership) proof|(?:aadhaar|ration|identity|voter id) cards?|property tax receipts?|(?:title|sale) deeds?|(?:site |dated |location )?(?:photographs?|photos?)|(?:site|location) maps?|(?:water|electricity|utility) bills?|previous complaint (?:copy|receipt))\b|முகவரிச்? சான்று|முகவரி ஆதாரம்|குடியிருப்புச்? சான்று|அடையாளச்? சான்று|ஆதார் அட்டை|குடும்ப அட்டை|சொத்து வரி ரசீது|புகைப்படங்கள்|புகைப்படம்|இட வரைபடம்/giu;

// Keep clauses as verbatim excerpts. Common label and month abbreviations stay with their values.
function clauses(line: string) {
  const items: string[] = [];
  let start = 0;
  for (const match of line.matchAll(/[.!?;]+(?=[ \t])/gu)) {
    const end = match.index + match[0].length;
    const part = line.slice(start, end).trim();
    if (match[0] === "." && /\b(?:ref|no|dt|dr|mr|ms|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.$/i.test(part)) continue;
    items.push(part);
    start = end;
  }
  items.push(line.slice(start).trim());
  return items.filter(Boolean);
}

export function analyseReply(text: string) {
  const error = validateReply(text);
  if (error) return { error };
  const results: Finding[] = [];
  const seen = new Set<string>();
  let limited = false;
  function add(finding: Finding) {
    const key = JSON.stringify(finding);
    if (seen.has(key)) return;
    if (results.length >= findingsLimit) { limited = true; return; }
    seen.add(key);
    results.push(finding);
  }

  let listQuote = "";
  for (const rawLine of text.match(/[^\r\n]*(?:\r\n|\r|\n|$)/gu) ?? []) {
    const line = rawLine.trim();
    const heading = line.match(documentHeading);
    const item = line.match(bullet);
    if (heading && line.length === heading[0].length) listQuote = rawLine;
    else if (listQuote && item && listQuote.length < 2_000) {
      const value = line.slice(item[0].length);
      listQuote += rawLine;
      if (value && !negative.test(listQuote) && !listPlaceholder.test(value)) {
        add({ kind: "document", value, quote: listQuote.trim() });
      }
    } else listQuote = "";

    for (const quote of clauses(line)) {
      if (rejection.test(quote)) add({ kind: "status", value: quote, quote });
      for (const mention of quote.matchAll(reference)) {
        const value = mention[1];
        if (!dates(value).some(date => date.value === value)) add({ kind: "reference", value, quote });
      }
      // Match each request separately, keeping conditions and exceptions in the source quote.
      const parts = quote.split(/(?:,\s*|\s+)(?:but\s+|and\s+)(?=(?:please|you|do not|we|our office)\b)|,\s*(?=please\b|do not\b)/iu);
      for (const part of parts) {
        const instruction = part.replace(/(?:,\s*|\s+and\s+)not\s+(?!later than\b).+$/iu, "");
        const actionable = !negative.test(instruction) && !officeAction.test(instruction);
        const asksForDocument = actionable && documentRequest.test(instruction);
        const appeal = actionable && appealRequest.test(instruction);
        const asks = appeal || asksForDocument || (actionable && responseRequest.test(instruction));
        if (asks) add({ kind: appeal ? "appeal" : "action", value: part, quote });
        for (const date of dates(part)) {
          const before = part.slice(0, date.index);
          const after = part.slice(date.index + date.value.length);
          const due = date.index < instruction.length && actionable &&
            (dueLabel.test(before) || (asks && (duePrefix.test(before) || tamilDue.test(after))));
          add({ kind: due ? "deadline" : "date", value: date.value, quote, ambiguous: date.ambiguous });
        }
        if (asks) {
          for (const mention of instruction.matchAll(relativeDue)) {
            add({ kind: "deadline", value: mention[0], quote });
          }
        }
        const listed = instruction.match(documentHeading);
        if (listed && actionable) {
          const value = instruction.slice(listed[0].length);
          if (value && !listPlaceholder.test(value)) add({ kind: "document", value, quote });
        } else if (asksForDocument) {
          for (const mention of instruction.matchAll(documentName)) add({ kind: "document", value: mention[0], quote });
        }
      }
    }
  }
  const order: Finding["kind"][] = ["status", "appeal", "action", "deadline", "document", "reference", "date"];
  return { findings: results.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)), limited };
}

export function replyFollowUp(language: Language, checked: Finding[], date: string): Petition {
  const tamil = language === "ta-IN";
  const values = (kind: Finding["kind"]) => [...new Set(checked.filter(item => item.kind === kind).map(item => item.value))];
  const references = values("reference");
  const selected = ([
    ["status", tamil ? "பதிலில் உள்ள நிலை" : "Status wording in the reply"],
    ["appeal", tamil ? "மேல்முறையீடு குறித்த வரி" : "Appeal wording in the reply"],
    ["action", tamil ? "பதிலில் உள்ள கோரிக்கை" : "Request in the reply"],
    ["date", tamil ? "பதிலில் குறிப்பிடப்பட்ட தேதி" : "Date mentioned in the reply"],
    ["deadline", tamil ? "பதிலில் குறிப்பிடப்பட்ட காலக்கெடு" : "Time mentioned for a response"],
    ["document", tamil ? "பதிலில் குறிப்பிடப்பட்ட ஆவணம்" : "Document mentioned in the reply"],
  ] as const).flatMap(([kind, label]) => values(kind).map(value => `${label} · “${value}”`));
  return {
    sender: "", recipient: "", date,
    subject: tamil ? "அலுவலகப் பதில் தொடர்பான தொடர் மனு" : "Follow-up on the reply I received",
    description: [
      tamil ? "எனக்குக் கிடைத்த பதில் தொடர்பாக விளக்கம் கோருகிறேன்." : "I am writing to ask for clarification about the reply I received.",
      ...selected,
    ].join("\n"),
    action: tamil ? "நான் அடுத்து என்ன செய்ய வேண்டும் என்பதைத் தெரிவிக்கவும். சமர்ப்பிக்க வேண்டிய ஆவணங்களும் காலக்கெடுவும் இருந்தால், அவற்றை உறுதிப்படுத்தவும்."
      : "Please confirm the next step and whether any documents or deadline apply to my case.",
    reference: references.join("\n"), location: "", district: "", duration: "", evidence: "",
  };
}
