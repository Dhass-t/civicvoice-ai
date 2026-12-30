import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import * as draft from "../src/lib/draft.ts";
import { analyseReply } from "../src/lib/reply.ts";

const unseen = process.argv.includes("--unseen");
const rows = readFileSync(new URL(unseen ? "./unseen.tsv" : "./holdout.tsv", import.meta.url), "utf8").trim().split(/\r?\n/);
assert.equal(rows.length, unseen ? 28 : 42);
const seen = new Set();
const cases = rows.map((line, index) => {
  const [language, label, target, text] = line.split("|");
  assert.ok(text && !seen.has(text));
  seen.add(text);
  const id = index + 1;
  if (language === "reply") {
    const actual = analyseReply(text).findings.filter(f => f.kind === label).map(f => f.value).join(",") || "-";
    return {id, language, deadline: actual === target, actual};
  }
  const actual = draft.classify(text).outcome;
  const rules = draft.classify(text, false).outcome;
  const location = draft.extract(text).location || "-";
  return {id, language, actual, rules, location, correct: actual === label, rulesCorrect: rules === label,
    placeCorrect: location === target, supplied: target !== "-"};
});
const count = prop => cases.filter(c => c[prop]).length;
const summary = { labels: count("correct"), rules: count("rulesCorrect"), locations: count("placeCorrect"),
  missing: cases.filter(c => c.placeCorrect && !c.supplied).length, deadlines: count("deadline") };
console.log(summary);
if (process.argv[2] && !process.argv[2].startsWith("--")) writeFileSync(process.argv[2], JSON.stringify({summary, cases}, null, 2) + "\n");
if (process.argv.includes("--check")) {
  const floors = unseen
    ? { labels: 20, locations: 24, missing: 17, deadlines: 4 }
    : { labels: 32, locations: 35, missing: 21, deadlines: 6 };
  for (const [key, minimum] of Object.entries(floors)) {
    assert.ok(summary[key] >= minimum, `Expected at least ${minimum} matches for ${key}`);
  }
  assert.ok(summary.labels >= summary.rules, "Hybrid score below the rules baseline");
}
