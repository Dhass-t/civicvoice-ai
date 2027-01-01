import directory from "./directory.json" with { type: "json" };
import { municipalCandidate } from "./municipal.ts";
import { corporation, jurisdiction } from "./jurisdiction.ts";
import type { Conversation } from "./draft";
import { validLocation } from "./location.ts";

export { jurisdiction };

function currentDirectory(today: string) {
  return directory.entries.filter(entry => entry.status === "verified" &&
    entry.checkedAt <= today && today < entry.reviewDueAt);
}

export function handoff(routeId: string, today = new Date().toISOString().slice(0,10)) {
  const entries = currentDirectory(today);
  const department = entries.find(entry => entry.id === routeId);
  const general = entries.find(entry => entry.id === "general");
  if (!department) return;
  const emailOffice = department.email ? department : general;
  return {
    department,
    email: emailOffice?.email && { ...emailOffice.email, name: emailOffice.name, ta: emailOffice.ta },
  };
}

export function route(state: Conversation, today = new Date().toISOString().slice(0,10)) {
  if (state.phase !== "confirmed" || !validLocation(state.draft.location) ||
    jurisdiction(state.draft) !== "supported") return;
  const {category, service, authority, district, location, description} = state.draft;
  const current = currentDirectory(today);
  const inPilot = /^(chennai|சென்னை)$/i.test(district) &&
    corporation.test(authority);
  const conflict = /\b(?:not (?:in |under )?(?:gcc|chennai|greater chennai corporation)|highways?|nh\s*[-–]?\s*\d+[a-z]?|private|railways?|gated (?:apartment|community)|(?:housing|apartment|residents['’]?) association)\b|மாநகராட்சி அல்ல|நெடுஞ்சாலை|தனியார்|ரயில்வே|இரயில்வே/i.test(location+" "+description);
  const candidate = municipalCandidate(authority);
  if (!conflict && candidate?.districtAliases?.some(alias => alias.toLowerCase() === district.trim().toLowerCase()) &&
      !/electricity board|power supply|மின்வாரியம்|மின்தடை|panchayat|ஊராட்சி/iu.test(description) &&
      candidate.routes.includes(category+":"+service) && current.includes(candidate)) return candidate;
  if (inPilot && !conflict && location.trim() && description.trim()) {
    const match = current.find(entry => entry.jurisdiction === "Chennai GCC" &&
      entry.routes.some(key => key === category + ":" + service));
    if (match) return match;
  }
  return current.find(entry => entry.id === "general");
}
