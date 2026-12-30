import assert from "node:assert/strict";
import test from "node:test";
import { emptyDraft, initial } from "../src/lib/draft.ts";
import { canApprovePetition, createPetition, evidenceItems, formatPetitionDate, petitionDate } from "../src/lib/petition.ts";

const date = "2026-12-29";
const confirmed = draft => ({ phase: "confirmed", draft: { ...emptyDraft, ...draft }, skipped: [] });

test("petition generation requires confirmed facts and leaves missing details blank", () => {
  const draft = { ...emptyDraft, description: "The lamp is out.", category: "lights", location: "Sample Street" };
  assert.equal(createPetition(initial, "en-IN", date), undefined);
  assert.equal(createPetition({ phase: "review", draft, skipped: [] }, "en-IN", date), undefined);
  const petition = createPetition(confirmed(draft), "en-IN", date);
  assert.deepEqual(petition, {
    sender: "", recipient: "", date, subject: "Petition regarding street lighting",
    description: draft.description, location: draft.location, district: "", duration: "", action: "", reference: "", evidence: "",
  });
});

test("Tamil template preserves multiline facts, long content and special characters verbatim", () => {
  const description = ('தெருவிளக்கு எரியவில்லை — “A&B” <Ward-7> ₹50.\n').repeat(180);
  const petition = createPetition(confirmed({
    category: "lights", description, authority: "வார்டு அலுவலகம்", reference: "REF/7-42", action: "விளக்கைச் சரிசெய்யவும்.",
  }), "ta-IN", date);
  assert.equal(petition.description, description);
  assert.equal(petition.subject, "தெருவிளக்குகள் தொடர்பான மனு");
  assert.equal(petition.recipient, "வார்டு அலுவலகம்");
  assert.equal(petition.reference, "REF/7-42");
  assert.equal(petition.action, "விளக்கைச் சரிசெய்யவும்.");
  assert.deepEqual(evidenceItems(" A&B <photo>\r\n\r\n  ஆதாரம் ₹50 "), ["A&B <photo>", "ஆதாரம் ₹50"]);
});

test("approval requires review, a subject and description, and idle playback", () => {
  const incomplete = createPetition(confirmed({ description: "Lamp out", category: "lights" }), "en-IN", date);
  assert.equal(canApprovePetition(incomplete, true, false), false);
  const petition = { ...incomplete, location: "Sample Street" };
  assert.equal(canApprovePetition(petition, true, false), true);
  assert.equal(canApprovePetition(petition, false, false), false);
  assert.equal(canApprovePetition(petition, true, true), false);
  assert.equal(canApprovePetition({ ...petition, description: " " }, true, false), false);
  assert.equal(canApprovePetition({ ...petition, subject: "" }, true, false), false);
  assert.equal(canApprovePetition({ ...petition, date: "2026-02-30" }, true, false), false);
  assert.equal(canApprovePetition({ ...petition, date: "" }, true, false), true);
});

test("document date uses the local calendar and formats without a timezone shift", () => {
  assert.equal(petitionDate(new Date(2026, 11, 29, 0, 5)), date);
  assert.equal(formatPetitionDate(date, "en-IN"), "29 December 2026");
  assert.match(formatPetitionDate(date, "ta-IN"), /டிசம்பர்/);
});
