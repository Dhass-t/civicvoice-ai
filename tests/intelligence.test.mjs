import test from "node:test";
import assert from "node:assert/strict";
import { classify, extract, advance, initial, emptyDraft } from "../src/lib/draft.ts";
import { route } from "../src/lib/routing.ts";
import { examples } from "./complaints.mjs";

test("measure exact category or abstention on synthetic text", () => {
  const totals = [0,0,0];
  let count = 0;
  for (const [expected, ...texts] of examples) {
    texts.forEach((text,i) => {
      count++;
      const {outcome} = classify(text);
      if (outcome === expected) totals[i]++;
      else console.log({text, expected, outcome});
      if (["ambiguous","unsupported"].includes(expected)) assert.equal(extract(text).category, "");
    });
  }
  const hits = totals.reduce((a,b) => a+b);
  console.log({hits, count, totals});
  assert.ok(hits >= 41);
});

test("extract supplied facts and leave missing ones empty", () => {
  const description = "No water at Lake Street for 3 days, Chennai district, GCC. Complaint no. CV-12. Please restore supply.";
  assert.deepEqual(extract(description), {description, category:"water", location:"Lake Street", district:"Chennai", authority:"GCC", service:"", duration:"3 days", reference:"CV-12", action:"restore supply"});
  const ta = "குப்பை, இடம்: முதல் தெரு, சென்னை மாவட்டம், சென்னை மாநகராட்சி, இரண்டு நாட்களாக. புகார் எண் 123. தயவுசெய்து அகற்றவும்.";
  assert.deepEqual(extract(ta), {description:ta, category:"garbage", location:"முதல் தெரு", district:"சென்னை", authority:"சென்னை மாநகராட்சி", service:"", duration:"இரண்டு நாட்களாக", reference:"123", action:"அகற்றவும்"});
  assert.equal(extract("Lake Road la kuppai for rendu naal").location,"Lake Road");
  assert.equal(extract("no water for 2 days or 3 days").duration,"");
  assert.equal(extract("அண்ணா நகரில் குப்பை").location,"அண்ணா நகரில்");
  assert.equal(extract("Pothole. Fix the road.").action,"Fix the road");
  assert.equal(extract("Chennai district, district: Madurai").district,"");
  assert.deepEqual(extract("bus late"), {...emptyDraft, description:"bus late"});
});

const answer = (s,value) => advance(s,{type:"answer",value});
const confirm = s => advance(s,{type:"confirm"});
const lookup = s => route(s,"2026-12-30")?.id;
test("clarify one field at a time, allow skipping, invalidate confirmation and operator", () => {
  let s = answer(initial,"Garbage and potholes");
  for (const [field, value] of Object.entries({category:"roads",location:"Lake Road",district:"Chennai",authority:"GCC",service:"gcc",duration:"",reference:"",action:"Repair"})) {
    assert.equal(s.field,field);
    assert.equal(confirm(s),s);
    s = answer(s,value);
  }
  assert.equal(s.phase,"review");
  assert.equal(lookup(s),undefined);
  s = confirm(s);
  assert.equal(lookup(s),"gcc");
  s = answer(advance(s,{type:"edit",field:"category"}),"water");
  assert.equal(s.field,"service");
  assert.equal(lookup(s),undefined);
  assert.equal(answer(s,"gcc"),s);
  assert.equal(lookup(confirm(answer(s,"metro"))),"metro");
  const changed = answer(advance(s,{type:"edit",field:"description"}),"Bus late");
  assert.equal(changed.field,"category");
  assert.equal(changed.draft.location,"");
});
test("route confirmed pilot services only, expire channels and fall back safely", () => {
  const state = (overrides={}) => ({phase:"confirmed", skipped:[], draft:{...emptyDraft, location:"Lake Street", district:"சென்னை", authority:"சென்னை மாநகராட்சி", description:"repair",category:"roads",service:"gcc",...overrides}});
  for (const [category,service,id] of [["water","metro","metro"],["lights","gcc","gcc"],["roads","gcc","gcc"],["garbage","gcc","gcc"],["drainage","storm","gcc"],["drainage","sewer","metro"]]) {
    assert.equal(lookup(state({category,service})),id);
  }
  for (const change of [{authority:""},{district:"Madurai"},{location:"NH 45"},{description:"not under GCC"},{category:"unsure"},{category:"drainage"},{service:""}]) assert.equal(lookup(state(change)),"general");
  assert.equal(route(state(),"2027-03-29"),undefined);
});
