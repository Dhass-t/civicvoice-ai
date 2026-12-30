import assert from "node:assert/strict";
import test from "node:test";
import {classify, extract} from "../src/lib/draft.ts";
import {analyseReply} from "../src/lib/reply.ts";

test("nearest neighbours recover noisy words only after rule abstention", () => {
  for (const [text, expected] of [["streetligth busted","lights"],["சாக்கட அடைச்சு கிடக்கு","drainage"]]) {
    assert.equal(classify(text, false).outcome, "unsupported");
    assert.equal(classify(text).outcome, expected);
  }
  assert.equal(classify("street name missing").outcome,"unsupported");
  assert.equal(classify("I lost my phone on Bird Street").outcome,"unsupported");
  assert.equal(classify("streetligth ".repeat(70)).outcome,"unsupported");
});

test("multiple learned signals require clarification and negated clauses are excluded", () => {
  assert.equal(classify("garbge and potholess").outcome, "ambiguous");
  assert.equal(extract("garbge and potholess").category, "");
  assert.equal(extract("Not a garbage issue, streetlights broken").category, "lights");
  assert.equal(extract("குப்பை பிரச்சினை இல்லை. தெருவிளக்கு பழுது").category, "lights");
});

test("new landmark, colloquial duration and request cues retain the source", () => {
  assert.equal(extract("Bins full and street la kuppai").location, "");
  assert.equal(extract("Blocked drain opposite West School").location, "West School");
  assert.equal(extract("மூணு நாளா குப்பை").duration, "மூணு நாளா");
  assert.equal(analyseReply("Kindly attach identity proof within 8 days.").findings[1].value,"within 8 days");
  assert.equal(analyseReply("Kindly do not attach identity proof within 8 days.").findings.length,0);
});
