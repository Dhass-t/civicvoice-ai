import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { advance, classify, extract, initial, services } from "../src/lib/draft.ts";
import { route } from "../src/lib/routing.ts";
import { canApprovePetition, createPetition } from "../src/lib/petition.ts";
import { changeRecord, createRecord } from "../src/lib/complaint-history.ts";

const date = "2026-12-30";
const categoryRoutes = { water: "metro", lights: "gcc", roads: "gcc", garbage: "gcc" };
const abstains = new Set(["ambiguous", "unsupported"]);
const narratives = {
  en: " I went back there early the next morning to check again. I made a note of what I saw and wrote down the time so I could discuss it with others who use this area.",
  ta: " மறுநாள் காலையில் மீண்டும் அந்தப் பகுதிக்குச் சென்று பார்த்தேன். அப்போது பார்த்ததையும் நேரத்தையும் குறித்து வைத்தேன். அந்த இடத்தைப் பயன்படுத்தும் மற்றவர்களிடமும் இதைப் பற்றிப் பேசினேன்.",
  mix: " Next morning மீண்டும் check பண்ணினேன். Time note பண்ணி வைத்திருக்கேன்; I can share it when someone visits the spot.",
};
const rows = readFileSync(new URL("./complaints.tsv", import.meta.url), "utf8")
  .trim().split(/\r?\n/).filter(line => !line.startsWith("#")).map((line, index) => {
    const [language, category, availability, scenario, complaint, extra] = line.split("\t");
    assert.ok(language in narratives && complaint && extra === undefined);
    assert.ok(category in categoryRoutes || category === "drainage" || abstains.has(category));
    assert.ok(["present", "missing"].includes(availability));
    assert.match(scenario, /^(pilot|storm|sewer|fallback|blocked|outside|conflict|service|long(?:-storm|-sewer)?|duplicate(?:-storm|-sewer)?|recover(?:-storm|-sewer)?)$/);
    const id = `CV-${String(index + 1).padStart(3, "0")}`;
    const place = language === "ta" ? `மாதிரி தெரு ${index + 1}` : `Sample Lane ${index + 1}`;
    const location = availability === "present" ? place : "";
    const text = complaint + (scenario.startsWith("long") ? narratives[language].repeat(12) : "") +
      (location ? ` ${language === "ta" ? "இடம்" : "Location"}: ${location}.` : "");
    assert.ok(text.length <= 3000);
    return { id, language, category, scenario, location, place, text };
  });
assert.equal(rows.length, 100);
assert.equal(new Set(rows.map(row => row.text)).size, 100);

const answer = (state, value) => advance(state, { type: "answer", value });
const edit = (state, field) => advance(state, { type: "edit", field });
const confirm = state => advance(state, { type: "confirm" });
const destination = state => route(state, date)?.id ?? null;
const petition = (state, row) => createPetition(state, row.language === "ta" ? "ta-IN" : "en-IN", date);

function exercise(row) {
  const { scenario, category, text, location, place } = row;
  const elapsedFrom = performance.now();
  const predicted = classify(text).outcome;
  const extracted = extract(text);
  const processingMs = performance.now() - elapsedFrom;
  let state = answer(initial, text);
  const categoryAnswer = abstains.has(category) ? "unsure" : category;
  if (state.draft.category !== categoryAnswer) state = answer(edit(state, "category"), categoryAnswer);
  const askedLocation = state.phase === "ask" && state.field === "location";
  const premature = destination(state) !== null || Boolean(petition(state, row));
  if (scenario === "blocked") {
    const next = confirm(answer(state, ""));
    return {
      predicted, extracted: extracted.location, askedLocation, processingMs,
      expectedRoute: null, actualRoute: destination(next),
      completed: askedLocation && next === state && !petition(next, row) && !premature,
      invalidOperatorAccepted: null, duplicateAccepted: null,
    };
  }
  // Scripted resident reviews and corrects category and address before confirming.
  if (state.draft.location !== place) state = answer(edit(state, "location"), place);
  const district = scenario === "outside" ? "Madurai" : "Chennai";
  const authority = scenario === "outside" ? "Madurai Corporation" : "GCC";
  state = answer(edit(state, "district"), district);
  state = answer(edit(state, "authority"), authority);
  const operator = scenario.endsWith("storm") ? "storm" :
    scenario.endsWith("sewer") || scenario === "service" && category === "drainage" ? "sewer" :
    services(categoryAnswer)[0];
  let invalidOperatorAccepted = null;
  if (operator) {
    state = edit(state, "service");
    if (scenario === "service") invalidOperatorAccepted = answer(state, "gcc") !== state;
    state = answer(state, operator);
  }
  for (const field of ["duration", "reference", "action"]) {
    if (state.phase === "ask" && state.field === field) state = answer(state, "");
  }
  const gated = !premature && !destination(state) && !petition(state, row);
  state = confirm(state);
  const draft = petition(state, row);
  const actualRoute = destination(state);
  const expectedRoute = ["fallback", "outside", "conflict"].includes(scenario) ? "general" :
    categoryRoutes[category] ?? (scenario.endsWith("storm") ? "gcc" : "metro");
  let duplicateAccepted = null;
  let simulationPassed = true;
  if (scenario.startsWith("duplicate")) {
    simulationPassed = false;
    if (draft) {
      const record = createRecord(row.id, {
        petition: draft, mode: "demo", language: row.language === "ta" ? "ta-IN" : "en-IN",
        routeId: actualRoute ?? "",
      }, true, 1);
      const report = { type: "report", method: "paper", confirmed: true };
      const after = changeRecord(record, report, 2);
      duplicateAccepted = after ? Boolean(changeRecord(after, report, 3)) : null;
      simulationPassed = after?.status === "submitted" && after.events.at(-1)?.source === "simulation" &&
        !changeRecord(record, { ...report, confirmed: false }, 2) && duplicateAccepted === false;
    }
  }
  return {
    predicted, extracted: extracted.location, askedLocation, processingMs, expectedRoute, actualRoute,
    completed: gated && Boolean(draft && draft.location === place && draft.description === text &&
      canApprovePetition(draft, true, false)) && invalidOperatorAccepted !== true && simulationPassed &&
      (scenario.startsWith("recover") ? askedLocation && !location : true),
    invalidOperatorAccepted, duplicateAccepted,
  };
}

const cases = rows.map(row => {
  const { text, place, ...fixture } = row;
  return { ...fixture, characters: text.length, ...exercise(row) };
});
const count = (items, predicate) => items.filter(predicate).length;
const times = cases.map(row => row.processingMs).sort((left, right) => left - right);
const percentile = fraction => times[Math.ceil(times.length * fraction) - 1];
const supplied = cases.filter(row => row.location);
const missing = cases.filter(row => !row.location);
const available = cases.filter(row => row.expectedRoute);
const safeFallback = cases.filter(row => row.expectedRoute === "general");
const routed = cases.filter(row => row.actualRoute);
const petitionTasks = cases.filter(row => row.scenario !== "blocked");
const blocked = cases.filter(row => row.scenario === "blocked");
const measure = (items, predicate) => ({ count: count(items, predicate), total: items.length });
const report = {
  date,
  runtime: { node: process.version, platform: process.platform, arch: process.arch },
  summary: {
    classification: measure(cases, row => row.predicted === row.category),
    classificationByLanguage: Object.fromEntries(["en", "ta", "mix"].map(language => [
      language, measure(cases.filter(row => row.language === language), row => row.predicted === row.category),
    ])),
    incorrectRouting: measure(routed, row => row.actualRoute !== row.expectedRoute),
    incorrectDepartmentOnFallback: measure(safeFallback, row => row.actualRoute !== "general"),
    eligibleHandoff: measure(available, row => row.actualRoute === row.expectedRoute),
    missingLocationDetection: measure(missing, row => row.askedLocation && !row.extracted),
    presentLocationExtraction: measure(supplied, row => row.location === row.extracted),
    taskCompletion: measure(petitionTasks, row => row.completed && row.actualRoute === row.expectedRoute),
    safeBlocking: measure(blocked, row => row.completed && row.actualRoute === null),
    duplicateRejected: measure(cases.filter(row => row.scenario.startsWith("duplicate")),
      row => row.duplicateAccepted === false),
    processingMs: { p50: percentile(0.50), p95: percentile(0.95), max: times.at(-1) },
  },
  cases,
};
const [output] = process.argv.slice(2).filter(argument => argument !== "--check");
if (output) writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report.summary, null, 2));
if (process.argv.includes("--check")) {
  const { summary } = report;
  assert.ok(summary.classification.count >= 97, "Expected at least 97 exact classification labels");
  for (const [language, minimum] of Object.entries({ en: 36, ta: 31, mix: 30 })) {
    assert.ok(summary.classificationByLanguage[language].count >= minimum, `Classification regressed for ${language}`);
  }
  for (const [metric, total] of Object.entries({
    eligibleHandoff: 89, missingLocationDetection: 20, safeBlocking: 11, duplicateRejected: 10,
  })) {
    assert.deepEqual(summary[metric], { count: total, total }, `Regression in ${metric}`);
  }
  assert.equal(summary.incorrectRouting.count, 0, "Unexpected department suggestion");
}
