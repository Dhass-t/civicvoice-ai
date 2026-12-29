import assert from "node:assert/strict";
import test from "node:test";
import { emptyDraft, missingFields } from "../src/lib/draft.ts";

test("blank and whitespace-only details need correction", () => {
  assert.deepEqual(missingFields(emptyDraft), ["description", "location", "category"]);
  assert.deepEqual(missingFields({ description: "Flooding", location: " ", category: "drainage" }), ["location"]);
});

test("Tamil details and explicitly unsure categories can be reviewed", () => {
  assert.deepEqual(missingFields({ description: "தெருவிளக்கு எரியவில்லை", location: "அண்ணா நகர்", category: "unsure" }), []);
});
