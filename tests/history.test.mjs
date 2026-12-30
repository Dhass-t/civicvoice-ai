import assert from "node:assert/strict";
import test from "node:test";
import {
  changeRecord, createRecord, expired, followUpPetition, isComplaintRecord, reminderDue, retentionDays, statuses,
} from "../src/lib/complaint-history.ts";
import { emptyDraft } from "../src/lib/draft.ts";
import { createPetition } from "../src/lib/petition.ts";
import { handoff, route } from "../src/lib/routing.ts";
import { complaintEmail, composerUrl } from "../src/lib/submission.ts";

const date = "2026-12-29";
const now = Date.parse(date);
const draftFacts = {
  ...emptyDraft, description: "A streetlight is out & needs repair.", category: "lights",
  location: "Sample Street", district: "Chennai", authority: "Greater Chennai Corporation",
  service: "gcc", reference: "EARLIER/123", action: "Repair the lamp",
};
const confirmed = { phase: "confirmed", skipped: [], draft: draftFacts };
const petition = createPetition(confirmed, "en-IN", date);
const snapshot = { mode: "personal", language: "en-IN", routeId: "gcc", petition };

test("saved petition edits invalidate the old handoff across draft and approval", () => {
  const original = createRecord("edited", snapshot, true, now);
  for (const field of ["location", "district", "recipient", "subject", "description", "action"]) {
    const revised = { ...petition, [field]: field === "location" ? "Changed Road" : "Changed" };
    const draft = changeRecord(original, { ...acts.draft, petition: revised }, now + 1);
    assert.equal(draft.routeId, "", field);
    assert.equal(changeRecord(draft, { ...acts.ready, petition: revised }, now + 2).routeId, "");
  }
  const signed = { ...petition, sender: "Sample sender", reference: "SAMPLE-42" };
  assert.equal(changeRecord(original, { ...acts.ready, petition: signed }, now + 1).routeId, "gcc");
});

const acts = {
  draft: { type: "save", petition, approved: false },
  ready: { type: "save", petition, approved: true },
  submitted: { type: "report", method: "email", confirmed: true },
  acknowledged: { type: "acknowledge", reference: "NEW/7-42", confirmed: true },
  inProgress: { type: "progress", status: "inProgress" },
  resolved: { type: "progress", status: "resolved" },
  followUp: { type: "progress", status: "followUp" },
};

function apply(record, target, elapsed = 1) {
  return changeRecord(record, acts[target], now + elapsed);
}

test("all complaint statuses allow only the defined transitions", () => {
  const draft = createRecord("sample", snapshot, false, now);
  const ready = apply(draft, "ready");
  const submitted = apply(ready, "submitted");
  const records = {
    draft, ready, submitted,
    acknowledged: apply(submitted, "acknowledged"),
    inProgress: apply(submitted, "inProgress"),
    resolved: apply(submitted, "resolved"),
    followUp: apply(submitted, "followUp"),
  };
  const allowed = {
    draft: ["ready"], ready: ["draft", "submitted"],
    submitted: ["acknowledged", "inProgress", "resolved", "followUp"],
    acknowledged: ["inProgress", "resolved", "followUp"],
    inProgress: ["resolved", "followUp"], resolved: [],
    followUp: ["acknowledged", "inProgress", "resolved"],
  };
  for (const from of statuses) {
    const current = records[from];
    assert.ok(isComplaintRecord(current), from);
    for (const to of statuses) {
      const next = apply(current, to, 2);
      const moves = from !== next?.status && next?.status === to;
      assert.equal(moves, allowed[from].includes(to), `${from} → ${to}`);
      if (next) assert.ok(isComplaintRecord(next));
    }
  }
});

test("submission requires an approved record, a valid method and an explicit report", () => {
  const draft = createRecord("sample", snapshot, false, now);
  const ready = createRecord("sample", snapshot, true, now);
  assert.equal(apply(draft, "submitted"), undefined);
  assert.equal(changeRecord(ready, { ...acts.submitted, confirmed: false }, now), undefined);
  assert.equal(changeRecord(ready, { ...acts.submitted, method: "invalid" }, now), undefined);
  assert.equal(apply(ready, "acknowledged"), undefined);
  assert.equal(changeRecord(draft, { ...acts.ready, petition: { ...petition, subject: "" } }, now), undefined);
  const submitted = apply(ready, "submitted");
  assert.deepEqual(ready.events.map(event => event.status), ["draft", "ready"]);
  assert.deepEqual(submitted.submission, { method: "email", at: now + 1 });
  assert.equal(submitted.events.at(-1).source, "userReported");
  assert.equal(submitted.acknowledgement, undefined);
  assert.equal(apply(submitted, "submitted"), undefined);
  assert.equal(apply(submitted, "draft"), undefined);
});

test("simulation is local and its reports cannot validate as personal events", () => {
  const sample = apply(createRecord("demo", { ...snapshot, mode: "demo" }, true, now), "submitted");
  const acknowledged = apply(sample, "acknowledged");
  assert.equal(sample.events.at(-1).source, "simulation");
  assert.equal(acknowledged.events.at(-1).source, "simulation");
  assert.equal(isComplaintRecord(acknowledged), true);
  assert.equal(isComplaintRecord({ ...acknowledged, mode: "personal" }), false);
  assert.equal(isComplaintRecord({ ...sample, status: "acknowledged" }), false);
});

test("acknowledgement evidence requires explicit confirmation and preserves later progress", () => {
  const submitted = apply(createRecord("sample", snapshot, true, now), "submitted");
  const progress = apply(submitted, "inProgress");
  for (const reference of [" ", "BAD\nNUMBER", "X".repeat(121)]) {
    assert.equal(changeRecord(submitted, { ...acts.acknowledged, reference }, now), undefined);
  }
  assert.equal(changeRecord(submitted, { ...acts.acknowledged, confirmed: false }, now), undefined);
  const annotated = apply(progress, "acknowledged");
  assert.equal(annotated.status, "inProgress");
  assert.equal(annotated.acknowledgement, "NEW/7-42");
  assert.equal(annotated.events.at(-1).kind, "acknowledgement");
  assert.equal(apply(annotated, "acknowledged"), undefined);
});

test("reminders use calendar dates and are cleared on resolution", () => {
  const ready = createRecord("sample", snapshot, true, now);
  const submitted = apply(ready, "submitted");
  const action = { type: "remind", date: "2027-01-02" };
  assert.equal(changeRecord(ready, action, now), undefined);
  assert.equal(changeRecord(submitted, { ...action, date: "2027-02-31" }, now), undefined);
  const reminded = changeRecord(submitted, action, now + 4);
  assert.equal(reminderDue(reminded, "2027-01-01"), false);
  assert.equal(reminderDue(reminded, action.date), true);
  assert.equal(reminderDue(reminded, "2027-01-05"), true);
  assert.equal(changeRecord(reminded, { ...action, date: "" }, now).reminder, undefined);
  const resolved = apply(reminded, "resolved", 5);
  assert.equal(resolved.reminder, undefined);
  assert.equal(changeRecord(resolved, action, now), undefined);
  const threshold = reminded.updatedAt + retentionDays * 86_400_000;
  assert.equal(expired(reminded, threshold - 1), false);
  assert.equal(expired(reminded, threshold), true);
});

test("follow-up reuses the saved facts and the actual entry for this complaint's reference", () => {
  const ready = createRecord("sample", snapshot, true, now);
  const submitted = apply(ready, "submitted");
  assert.equal(followUpPetition(ready, date), undefined);
  assert.equal(followUpPetition(submitted, date).reference, "");
  const acknowledged = apply(submitted, "acknowledged");
  const followUp = followUpPetition(acknowledged, "2027-01-02");
  assert.equal(followUp.date, "2027-01-02");
  assert.equal(followUp.description, petition.description);
  assert.equal(followUp.reference, "NEW/7-42");
  assert.match(followUp.action, /Repair the lamp/);
  assert.equal(followUpPetition(apply(acknowledged, "resolved"), date), undefined);
  assert.match(followUpPetition({ ...acknowledged, language: "ta-IN" }, date).subject, /^தொடர் மனு/);
});

test("handoff selects current official channels and identifies the statewide email fallback", () => {
  const gcc = route(confirmed, date);
  assert.equal(handoff(gcc.id, date).department.portal.url, "https://erp.chennaicorporation.gov.in/pgr/");
  assert.match(handoff(gcc.id, date).department.paper.en, /Ripon Building/);
  assert.equal(handoff(gcc.id, date).email.address, "cmhelpline@tn.gov.in");
  assert.equal(handoff(gcc.id, date).email.name, "Tamil Nadu CM Helpline");
  assert.match(handoff("metro", date).department.portal.url, /cms-cmwssb.tn.gov.in/);
  assert.match(handoff("general", date).department.portal.url, /cmhelpline.tnega.org/);
  for (const unavailable of ["2026-12-28", "2027-03-29"]) assert.equal(handoff("gcc", unavailable), undefined);
  assert.equal(handoff("unknown", date), undefined);
});

test("email prefills Unicode and safely encodes fields without a send or attachment directive", () => {
  const email = complaintEmail({ ...petition, subject: "மனு & lamp?\nBcc: stranger@example.invalid",
    description: "இடம் A&B <ward>\nLine 2", evidence: "A&B image" }, "ta-IN");
  assert.doesNotMatch(email.subject, /\n/);
  assert.match(email.body, /இடம் A&B <ward>/);
  const link = new URL(composerUrl("cmhelpline@tn.gov.in", email.subject, email.body));
  assert.equal(link.protocol, "mailto:");
  assert.deepEqual([...link.searchParams.keys()], ["subject", "body"]);
  assert.equal(link.searchParams.get("subject"), email.subject);
  assert.equal(link.searchParams.get("body"), email.body.replace(/\n/g, "\r\n"));
  assert.equal(composerUrl("test@example.invalid?bcc=someone", "", ""), undefined);
  assert.equal(composerUrl("test@example.invalid", "Subject", "கோ".repeat(500)), undefined);
  assert.match(complaintEmail(petition, "en-IN", true).subject, /^\[DEMONSTRATION\]/);
});
