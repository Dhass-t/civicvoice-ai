const amounts: Record<string, number> = {
  one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10,
  ஒரு:1, ஒன்று:1, இரண்டு:2, ரெண்டு:2, மூன்று:3, மூணு:3, நான்கு:4, நாலு:4,
  ஐந்து:5, ஆறு:6, ஏழு:7, எட்டு:8, ஒன்பது:9, பத்து:10,
};
const number = "(?:\\d+(?:\\.\\d+)?|" + Object.keys(amounts).join("|") + ")";
const unit = "(?:years?|months?|weeks?|days?|hours?|ஆண்டுகளாக|ஆண்டுகள்|வருஷமா|வருடங்கள்|வருடம்|மாதங்களாக|மாதங்கள்)";
const duration = new RegExp("(?<![\\p{L}\\p{M}\\d/.-])("+number+")(?:\\s*(to|முதல்|–|-)\\s*("+number+")|\\s+(and a half)|\\s+("+number+"))?\\s+("+unit+")(?![\\p{L}\\p{M}\\d])","giu");
const value = (n: string) => amounts[n.toLowerCase()] ?? Number(n);

export function durationFact(text: string) {
  const spans = [...text.normalize().matchAll(duration)];
  if (spans.length !== 1) return "";
  const [raw, a, sep, b, half, adjacent, units] = spans[0];
  const start = value(a);
  const finish = b || adjacent ? value(b || adjacent) : undefined;
  if (start > 120 && /year|ஆண்|வரு/i.test(units)) return "";
  if (finish !== undefined) {
    if (finish < start || finish > 120 || adjacent && units !== "வருஷமா") return "";
    if (sep === "முதல்") return start+" முதல் "+finish+" "+units;
    return adjacent ? "சுமார் "+start+"–"+finish+" ஆண்டுகள்" : start+"–"+finish+" "+units;
  }
  if (half) return (start + .5)+" "+units;
  if (/^(?:days?|hours?|weeks?)$/i.test(units)) return raw;
  return start+" "+units;
}

export function reviewedNarrative(raw: string, confirmedDuration: string) {
  const found = [...raw.normalize().matchAll(duration)];
  const source = found.length === 1 && durationFact(raw) !== confirmedDuration
    ? raw.normalize().replace(found[0][0], confirmedDuration) : raw;
  return source.split(/[;\n]+/).filter(part => !/^\s*(?:my name is|home address\s*:|residential address\s*:|என் பெயர்|வசிக்கும் முகவரி\s*:)/iu.test(part)).join("; ").trim() || raw;
}

export function unclearDuration(text: string) {
  return (text.trim() !== "" && text.trim().toLowerCase().split(/\s+/).every(word => Object.hasOwn(amounts,word))) ||
    /^\s*[\d\s.,/–-]+\s*$/.test(text) ||
    (Array.from(text.normalize().matchAll(duration)).length > 0 && !durationFact(text));
}

export function correctedAnswer(value: string) {
  const split = value.trim().replace(/^இல்லை,\s*/, "").split(/\s+இல்லை\s*[,，]\s*/u);
  return split.length === 2 && split[1].trim() ? split[1].trim().replace(/[.。]$/, "") : value.trim();
}

export function correctedAddress(previous: string, spoken: string) {
  const change = /^(?:வீட்டு எண்|house number)\s+(\d+)\s+(?:இல்லை|not)[, ]+\s*(\d+)[.!]?$/iu.exec(spoken.trim());
  if (!change) return correctedAnswer(spoken);
  const number = new RegExp("(?<!\\d)"+change[1]+"(?!\\d)", "g");
  return [...previous.matchAll(number)].length === 1 ? previous.replace(number,change[2]) : previous;
}

export function personalFacts(text: string) {
  function labelled(pattern: RegExp) {
    return pattern.exec(text)?.[1]?.trim() || "";
  }
  return {
    name: labelled(/(?:my name is|என் பெயர்)\s+([^,.;\n]+)/iu),
    address: labelled(/(?:residential address|home address|என் வீட்டு முகவரி|வசிக்கும் முகவரி)\s*[:：]\s*([^.;\n]+)/iu),
    ward: labelled(/(?:ward(?: number)?|வார்டு(?: எண்)?)\s*[:#]?\s*(\d{1,3})(?!\d)/iu),
    pin: labelled(/(?:pin(?: code)?|அஞ்சல் குறியீடு)\s*[:#]?\s*(\d{6})(?!\d)/iu),
    phone: labelled(/(?:my phone|contact number|தொடர்பு எண்)\s*[:：]\s*([+\d][\d ()-]{6,20})(?=[.;,\n]|$)/iu),
    street: labelled(/(?:affected street|பாதிக்கப்பட்ட தெரு)\s*[:：]\s*([^.;,\n]+)/iu),
    landmark: labelled(/(?:landmark|அடையாள இடம்)\s*[:：]\s*([^.;,\n]+)/iu),
    locality: labelled(/(?:locality|பகுதி)\s*[:：]\s*([^.;,\n]+)/iu),
    enclosures: labelled(/(?:enclosures|இணைப்புகள்)\s*[:：]\s*([^.;\n]+)/iu),
    impact: labelled(/(?:impact|பாதிப்பு)\s*[:：]\s*([^.;\n]+)/iu),
  };
}
