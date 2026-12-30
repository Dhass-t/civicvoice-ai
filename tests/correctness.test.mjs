import test from "node:test";
import assert from "node:assert/strict";
import { advance, emptyDraft, extract, initial } from "../src/lib/draft.ts";
import * as routing from "../src/lib/routing.ts";
import { canApprovePetition, createPetition } from "../src/lib/petition.ts";
import { analyseReply } from "../src/lib/reply.ts";

const date = "2026-12-30";
const confirmed = changes => ({ phase: "confirmed", skipped: [], draft: {
  ...emptyDraft, description: "Streetlight out", location: "Lake Road", category: "lights",
  district: "Chennai", authority: "GCC", service: "gcc", ...changes,
}});
const answer = (state, value) => advance(state, { type: "answer", value });

test("weather, time and manner leave the location question open", () => {
  for (const phrase of ["in the rain", "in heavy fog", "at 7 pm yesterday", "in two days",
    "in poor condition", "on and off", "in மழையில்", "in romba mosamana nilamai"]) {
    const state = answer(initial, "A streetlight failed " + phrase + ".");
    assert.equal(state.field, "location", phrase);
  }
  assert.equal(extract("மழையில் தெருவிளக்கு எரியவில்லை").location, "");
});

test("invalid labelled and direct answers cannot pass review or edited approval", () => {
  const waiting = answer(initial, "Streetlight failed");
  const petition = createPetition(confirmed({}), "en-IN", date);
  for (const location of ["the rain", "in the morning", "three days", "மழையில்", "நேற்று இரவு",
    "மூன்று நாட்களாக", "rendu naal", "unknown", "poor condition", "the middle of the road", "தெருவிளக்கு எரியவில்லை", "123", ""]) {
    assert.equal(extract("இடம்: " + location).location, "", location);
    assert.equal(answer(waiting, location), waiting);
    assert.equal(canApprovePetition({ ...petition, location }, true, false), false);
    assert.equal(routing.route(confirmed({ location }), date), undefined);
  }
});

test("named landmarks and multilingual street names survive extraction", () => {
  for (const [text, location] of [
    ["Streetlight failed in the rain near Lake Road.", "Lake Road"],
    ["No water at Rain Tree Street.", "Rain Tree Street"],
    ["No water at Park Street.", "Park Street"],
    ["குப்பை near Green Park.", "Green Park"],
    ["அண்ணா நகரில் குப்பை", "அண்ணா நகரில்"],
    ["மாதிரி தெருவில் தெருவிளக்கு எரியவில்லை", "மாதிரி தெரு"],
    ["Anna Nagar la kuppai", "Anna Nagar"],
  ]) assert.equal(extract(text).location, location);
});

test("out-of-state evidence overrides even a conflicting pilot selection", () => {
  for (const changes of [{ district: "Bengaluru", authority: "BBMP" }, { authority: "BBMP" },
    { district: "பெங்களூரு" }, { location: "MG Road, Bengaluru" }, { description: "Streetlight in Bangalore" },
    { district: "Hyderabad", authority: "GHMC" }]) {
    assert.equal(routing.route(confirmed(changes), date), undefined);
    assert.equal(routing.jurisdiction(confirmed(changes).draft), "unsupported");
  }
});

test("missing and unknown stay unrouted, Tamil Nadu fallback requires a basis", () => {
  for (const [district, authority, expected, id] of [
    ["", "", "missing", undefined], ["Elsewhere", "Unlisted", "unknown", undefined],
    ["Chennai", "GCC", "supported", "gcc"], ["Madurai", "Madurai Corporation", "supported", "general"],
    ["சென்னை", "", "supported", "general"],
  ]) {
    const state = confirmed({ district, authority });
    assert.equal(routing.jurisdiction(state.draft), expected);
    assert.equal(routing.route(state, date)?.id, id);
  }
});

const values = (text, kind) => analyseReply(text).findings.filter(f => f.kind === kind).map(f => {
  assert.ok(text.includes(f.quote) && f.quote.includes(f.value));
  return f.value;
});

test("explicit rejection and appeal preserve the relative deadline", () => {
  const text = "Your complaint has been rejected.\nPlease appeal within 10 days.";
  assert.equal(values(text, "status").length, 1);
  assert.deepEqual(values(text, "appeal"), ["Please appeal within 10 days."]);
  assert.deepEqual(values(text, "deadline"), ["within 10 days"]);
  assert.deepEqual(values(text, "date"), []);
});

test("a trailing exception does not negate the document or deadline", () => {
  const text = "Please submit the address proof by 5 January 2027, not the original.";
  assert.deepEqual(values(text, "document"), ["address proof"]);
  assert.deepEqual(values(text, "deadline"), ["5 January 2027"]);
  assert.deepEqual(values(text, "action"), [text]);
  assert.deepEqual(values("Please submit address proof, not identity proof.", "document"), ["address proof"]);
});

test("negated, hypothetical and office actions remain separate", () => {
  for (const text of ["Your complaint has not been rejected.", "If your complaint is rejected, contact us.",
    "Do not appeal within 5 days.", "We will appeal within 7 days.", "Please do not submit address proof."]) {
    for (const kind of ["status", "action", "appeal", "deadline", "document"]) assert.deepEqual(values(text, kind), []);
  }
  assert.deepEqual(values("Do not submit photos, but please send address proof within 4 days.", "deadline"), ["within 4 days"]);
});

test("Tamil rejection and appeal retain the source wording", () => {
  const text = "உங்கள் மனு நிராகரிக்கப்பட்டது. 10 நாட்களுக்குள் மேல்முறையீடு செய்யவும்.";
  assert.equal(values(text, "status").length, 1);
  assert.deepEqual(values(text, "appeal"), ["10 நாட்களுக்குள் மேல்முறையீடு செய்யவும்."]);
  assert.deepEqual(values(text, "deadline"), ["10 நாட்களுக்குள்"]);
});
