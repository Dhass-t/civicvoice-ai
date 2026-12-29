import type { Language } from "./draft";
import { canApprovePetition, formatPetitionDate, petitionFields, retainedRoute, type Petition } from "./petition.ts";

export const retentionDays = 90;
export const statuses = ["draft", "ready", "submitted", "acknowledged", "inProgress", "resolved", "followUp"] as const;
export const methods = ["email", "portal", "paper", "phone", "other"] as const;
export type Status = typeof statuses[number];
export type Method = typeof methods[number];
export type Mode = "personal" | "demo";

export const transitions: Record<Status, readonly Status[]> = {
  draft: ["ready"],
  ready: ["draft", "submitted"],
  submitted: ["acknowledged", "inProgress", "resolved", "followUp"],
  acknowledged: ["inProgress", "resolved", "followUp"],
  inProgress: ["resolved", "followUp"],
  resolved: [],
  followUp: ["acknowledged", "inProgress", "resolved"],
};

type HistoryEvent = {
  status: Status;
  at: number;
  source: "local" | "userReported" | "simulation";
  kind: "status" | "acknowledgement";
};

export type ComplaintSnapshot = { mode: Mode; language: Language; routeId: string; petition: Petition };
export type ComplaintRecord = ComplaintSnapshot & {
  id: string;
  revision: number;
  status: Status;
  updatedAt: number;
  submission?: { method: Method; at: number };
  acknowledgement?: string;
  reminder?: string;
  events: HistoryEvent[];
};

export type HistoryAction =
  | { type: "save"; petition: Petition; approved: boolean }
  | { type: "report"; method: Method; confirmed: boolean }
  | { type: "acknowledge"; reference: string; confirmed: boolean }
  | { type: "progress"; status: "inProgress" | "resolved" | "followUp" }
  | { type: "remind"; date: string };

export function createRecord(id: string, snapshot: ComplaintSnapshot, approved: boolean, now: number): ComplaintRecord {
  const draft: ComplaintRecord = {
    ...snapshot, id, revision: 0, status: "draft", updatedAt: now,
    events: [{ status: "draft", at: now, source: "local", kind: "status" }],
  };
  return approved ? (changeRecord(draft, { type: "save", petition: snapshot.petition, approved }, now) ?? draft) : draft;
}

export function changeRecord(record: ComplaintRecord, action: HistoryAction, now: number): ComplaintRecord | undefined {
  const update = { ...record, updatedAt: now, revision: record.revision + 1 };
  const source = record.mode === "demo" ? "simulation" : "userReported";
  function move(status: Status, origin: HistoryEvent["source"]) {
    if (!transitions[record.status].includes(status)) return;
    return { ...update, status, events: [...record.events, { status, at: now, source: origin, kind: "status" } as const] };
  }
  switch (action.type) {
    case "save": {
      if (record.submission || !validPetition(action.petition)) return;
      if (action.approved && !canApprovePetition(action.petition, true, false)) return;
      const status = action.approved ? "ready" : "draft";
      // An edited approved petition is saved either as Draft or as freshly approved Ready.
      const next = status === record.status ? update : move(status, "local");
      const routeId = retainedRoute(record.routeId, record.petition, action.petition);
      return next && { ...next, petition: action.petition, routeId };
    }
    case "report": {
      if (!action.confirmed || record.submission || !methods.includes(action.method)) return;
      const next = move("submitted", source);
      return next && { ...next, submission: { at: now, method: action.method } };
    }
    case "acknowledge": {
      const reference = action.reference.trim();
      if (!record.submission || !action.confirmed || !validReference(reference) || record.acknowledgement === reference) return;
      const status = transitions[record.status].includes("acknowledged") ? "acknowledged" : record.status;
      return {
        ...update, acknowledgement: reference, status,
        events: [...record.events, { status, at: now, source, kind: "acknowledgement" }],
      };
    }
    case "progress": {
      if (!record.submission || !["inProgress", "resolved", "followUp"].includes(action.status)) return;
      const next = move(action.status, source);
      return next && (action.status === "resolved" ? { ...next, reminder: undefined } : next);
    }
    case "remind":
      if (!record.submission || record.status === "resolved" || (action.date && !formatPetitionDate(action.date, record.language))) return;
      return { ...update, reminder: action.date || undefined };
  }
}

export function reminderDue(record: ComplaintRecord, today: string) {
  return record.status !== "resolved" && Boolean(record.reminder && record.reminder <= today);
}

export function expired(record: { updatedAt: number }, now: number) {
  return Number.isFinite(record.updatedAt) && now - record.updatedAt >= retentionDays * 86_400_000;
}

export function followUpPetition(record: ComplaintRecord, date: string): Petition | undefined {
  if (!record.submission || record.status === "resolved") return;
  const original = record.petition;
  const tamil = record.language === "ta-IN";
  return {
    ...original,
    date,
    subject: (tamil ? "தொடர் மனு · " : "Follow-up · ") + original.subject,
    action: [
      tamil ? "இந்தப் புகாரின் தற்போதைய நிலையைத் தெரிவிக்கவும்." : "Please provide an update on this complaint.",
      original.action,
    ].filter(Boolean).join("\n"),
    reference: record.acknowledgement ?? "",
  };
}

function validReference(value: unknown) {
  return typeof value === "string" && Boolean(value.trim()) && value.length <= 120 && !/[\x00-\x1F\x7F]/.test(value);
}

function validPetition(value: unknown): value is Petition {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return petitionFields.every(field => typeof record[field] === "string" && record[field].length <= 30_000) &&
    (!record.date || Boolean(formatPetitionDate(record.date as string, "en-IN")));
}

export function isComplaintRecord(value: unknown): value is ComplaintRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as ComplaintRecord;
  if (typeof record.id !== "string" || !record.id || !Number.isSafeInteger(record.revision) || record.revision < 0 ||
    !Number.isFinite(record.updatedAt) || !statuses.includes(record.status) ||
    (record.language !== "en-IN" && record.language !== "ta-IN") ||
    (record.mode !== "personal" && record.mode !== "demo") ||
    typeof record.routeId !== "string" || !/^[a-z0-9-]{0,40}$/.test(record.routeId) || !validPetition(record.petition)) return false;
  const submitted = record.status !== "draft" && record.status !== "ready";
  if (submitted !== Boolean(record.submission) ||
    (record.submission && (!methods.includes(record.submission.method) || !Number.isFinite(record.submission.at))) ||
    (record.acknowledgement !== undefined && (!submitted || !validReference(record.acknowledgement))) ||
    (record.status === "acknowledged" && !record.acknowledgement) ||
    (record.reminder !== undefined && (typeof record.reminder !== "string" || !submitted ||
      record.status === "resolved" || !formatPetitionDate(record.reminder, record.language)))) return false;
  return Array.isArray(record.events) && record.events.length > 0 && record.events.at(-1)?.status === record.status &&
    record.events.every(event => event && statuses.includes(event.status) && Number.isFinite(event.at) &&
      (event.kind === "status" || event.kind === "acknowledgement") &&
      (event.source === "local" || event.source === (record.mode === "demo" ? "simulation" : "userReported")));
}
