import assert from "node:assert/strict";
import test from "node:test";
import { advance, classify, extract, initial } from "../src/lib/draft.ts";
import { route } from "../src/lib/routing.ts";
import { createPetition } from "../src/lib/petition.ts";

const date = "2026-12-30";
const answer = (state, value) => advance(state, { type: "answer", value });
const confirm = state => advance(state, { type: "confirm" });

test("temporal phrases do not fill location, while street names can include a weekday", () => {
  for (const phrase of ["on Wednesday night", "at midnight", "at 7:30 pm", "in the last week", "in the evening yesterday"]) {
    assert.equal(extract(`A street lamp flickered ${phrase}.`).location, "", phrase);
  }
  assert.equal(extract("A street lamp flickered on Friday Street.").location, "Friday Street");
});

test("a vending machine alone establishes neither municipal supply nor a street address", () => {
  const draft = extract("There is no water in the vending machine.");
  assert.equal(draft.category, "");
  assert.equal(draft.location, "");
  assert.equal(classify("No water from a vending machine. Our tap water also stopped.").outcome, "water");
  assert.equal(extract("No water near the vending machine on Hill Street.").category, "water");
});

test("explicit English and Tamil location labels override incidental mentions and conflicting labels stay blank", () => {
  assert.equal(extract("The drain overflows in the rain. Location: Example Crescent.").location, "Example Crescent");
  assert.equal(extract("குப்பை எடுக்கவில்லை. இடம்: எடுத்துக்காட்டு தெரு.").location, "எடுத்துக்காட்டு தெரு");
  assert.equal(extract("Pothole. Location: East Lane. Location: West Lane.").location, "");
});

test("unsupported transport still abstains, while supported asset vocabulary classifies", () => {
  assert.equal(classify("The train timetable changed.").outcome, "unsupported");
  assert.equal(classify("The tarmac is crumbling.").outcome, "roads");
  assert.equal(classify("The municipal standpipe is empty.").outcome, "water");
  assert.equal(classify("தெருவில் கழிவுத் தொட்டி நிரம்பியுள்ளது.").outcome, "garbage");
});

test("missing address blocks rendering, and ownership conflicts override a confirmed operator", () => {
  let state = answer(initial, "The streetlight serving a gated community stopped at midnight.");
  assert.equal(state.field, "location");
  assert.equal(confirm(answer(state, "")), state);
  assert.equal(createPetition(state, "en-IN", date), undefined);
  for (const value of ["Example Crescent", "Chennai", "GCC", "gcc", "", "", ""]) {
    state = answer(state, value);
  }
  assert.equal(state.phase, "review");
  assert.equal(route(state, date), undefined);
  state = confirm(state);
  assert.equal(route(state, date)?.id, "general");
  assert.equal(createPetition(state, "en-IN", date)?.location, "Example Crescent");
});

test("confirmed drainage switches safely from corporation storm service to Metrowater sewer", () => {
  let state = answer(initial, "A blocked drain is overflowing. Location: Example Crescent.");
  for (const value of ["Chennai", "GCC", "storm", "", "", ""]) state = answer(state, value);
  state = confirm(state);
  assert.equal(route(state, date)?.id, "gcc");
  const editing = advance(state, { type: "edit", field: "service" });
  assert.equal(route(editing, date), undefined);
  assert.equal(answer(editing, "metro"), editing);
  assert.equal(route(confirm(answer(editing, "sewer")), date)?.id, "metro");
  assert.equal(route(state, "2027-03-29"), undefined);
});

test("relative times and repeated days are not street addresses", () => {
  for (const phrase of ["at 9 pm yesterday", "in a row", "at night on Monday"]) {
    assert.equal(extract("No water for 3 days " + phrase).location, "", phrase);
  }
  assert.equal(extract("Garbage near East Street on Monday").location, "East Street");
  assert.equal(extract("No water on Monday Road").location, "Monday Road");
});

test("hyphenated highway identifiers and Tamil railway ownership require a fallback", () => {
  for (const location of ["NH-45", "NH  -  32", "ரயில்வே வளாகம்"]) {
    let state = answer(initial, "Pothole. Location: " + location + ".");
    for (const value of ["Chennai", "GCC", "gcc", "", "", ""]) state = answer(state, value);
    assert.equal(route(confirm(state), date)?.id, "general", location);
  }
});
