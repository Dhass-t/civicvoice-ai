import assert from "node:assert/strict";
import test from "node:test";
import { analyseReply, readReplyFile, replyFileLimit, replyFollowUp, replyTextLimit } from "../src/lib/reply.ts";

const englishReply = [
  "Ref. No. DEMO/26-A. Dated 29.12.2026.",
  "If your address changed, please submit proof of address and a site photograph on or before 15 January 2027.",
  "Please reply within 7 working days of receiving this letter.",
  "The office will review your request by 2027-01-20.",
].join("\n");
const tamilReply = [
  "புகார் எண்: DEMO/௨௬-7",
  "பதில் தேதி: ௨௯/௧௨/௨௦௨௬",
  "முகவரிச் சான்று மற்றும் புகைப்படம் ஆகியவற்றை 15 ஜனவரி 2027க்குள் சமர்ப்பிக்கவும்.",
  "இந்தக் கடிதம் கிடைத்த நாளிலிருந்து 7 வேலை நாட்களுக்குள் பதிலளிக்கவும்.",
].join("\r\n");

function hits(source, kind) {
  const result = analyseReply(source);
  assert.equal(result.error, undefined);
  for (const finding of result.findings) {
    assert.ok(source.includes(finding.quote), finding.quote);
    assert.ok(finding.quote.includes(finding.value));
  }
  return result.findings.filter(item => item.kind === kind);
}

test("English reply separates deadlines from letter dates and office activity", () => {
  assert.deepEqual(hits(englishReply, "reference").map(item => item.value), ["DEMO/26-A"]);
  assert.deepEqual(hits(englishReply, "date").map(item => item.value), ["29.12.2026", "2027-01-20"]);
  assert.deepEqual(hits(englishReply, "deadline").map(item => item.value), ["15 January 2027", "within 7 working days"]);
  const docs = hits(englishReply, "document");
  assert.deepEqual(docs.map(item => item.value), ["proof of address", "site photograph"]);
  assert.match(docs[0].quote, /^If your address changed,/);
});

test("Tamil and mixed-script dates, references and instructions preserve exact wording", () => {
  assert.deepEqual(hits(tamilReply, "reference").map(item => item.value), ["DEMO/௨௬-7"]);
  assert.deepEqual(hits(tamilReply, "date").map(item => item.value), ["௨௯/௧௨/௨௦௨௬"]);
  assert.deepEqual(hits(tamilReply, "deadline").map(item => item.value), ["15 ஜனவரி 2027", "7 வேலை நாட்களுக்குள்"]);
  assert.deepEqual(hits(tamilReply, "document").map(item => item.value), ["முகவரிச் சான்று", "புகைப்படம்"]);
});

test("ambiguous and missing-year dates stay as written while impossible dates are skipped", () => {
  const text = "Due date: 01/02/2027. Another note says January 18. Invalid examples: 31/02/2027, 2027-02-29.";
  const [due] = hits(text, "deadline");
  assert.equal(due.value, "01/02/2027");
  assert.equal(due.ambiguous, true);
  const dates = hits(text, "date");
  assert.deepEqual(dates.map(item => item.value), ["January 18"]);
  assert.equal(dates[0].ambiguous, true);
});

test("document list excerpts retain the heading and do not include unrelated sections", () => {
  const text = "Documents required:\r\n1. Signed location sketch\r\n• Ward office slip\r\n\r\nCosts:\r\n- service fee";
  const findings = hits(text, "document");
  assert.deepEqual(findings.map(item => item.value), ["Signed location sketch", "Ward office slip"]);
  assert.equal(findings[0].quote, "Documents required:\r\n1. Signed location sketch");
  assert.deepEqual(hits("Required documents: signed site sketch", "document").map(item => item.value), ["signed site sketch"]);
  assert.deepEqual(hits("Required documents: None.\nசமர்ப்பிக்க வேண்டிய ஆவணங்கள்: இல்லை", "document"), []);
});

test("negation, past requests and internal office actions do not produce instructions", () => {
  const text = [
    "Do not submit address proof by 18 Jan 2027.",
    "Identity proof is not required. Photos were already submitted.",
    "We will file the property tax receipt by 03/02/2027.",
    "முகவரிச் சான்று அனுப்ப வேண்டாம்.",
    "Please reply about the site photograph within 3 days.",
    "The request was rejected.",
  ].join("\n");
  assert.deepEqual(hits(text, "document"), []);
  assert.deepEqual(hits(text, "deadline").map(item => item.value), ["within 3 days"]);
  assert.deepEqual(analyseReply("This is an automated message. Your application was refused.").findings, []);
  const mixedActions = "Please submit proof of address and our office will respond by 15 January 2027.";
  assert.equal(hits(mixedActions, "deadline").length, 0);
  assert.equal(hits(mixedActions, "date")[0].value, "15 January 2027");
});

test("invalid or huge text falls back and result count is bounded without modifying the text", () => {
  assert.equal(analyseReply(" \t\n").error, "empty");
  assert.equal(analyseReply("A\x00B").error, "unreadable");
  assert.equal(analyseReply("A".repeat(replyTextLimit + 1)).error, "tooLarge");
  const sample = Array.from({ length: 100 }, (_, index) => `Complaint number: DEMO-${index}`).join("\n");
  const result = analyseReply(sample);
  assert.equal(result.findings.length, 60);
  assert.equal(result.limited, true);
});

test("text file validation rejects unsupported, oversized and invalid UTF-8 files", async () => {
  const file = (chunks, name, type = "") => new File(chunks, name, { type });
  assert.deepEqual(await readReplyFile(file([tamilReply], "reply.txt", "text/plain")), { text: tamilReply });
  assert.equal((await readReplyFile(file(["sample"], "reply.pdf", "application/pdf"))).error, "unsupported");
  assert.equal((await readReplyFile(file(["%PDF-1.7"], "reply.txt"))).error, "unsupported");
  assert.equal((await readReplyFile(file([Uint8Array.of(0xC3, 0x28)], "reply.txt"))).error, "unreadable");
  assert.equal((await readReplyFile(file([""], "reply.txt"))).error, "empty");
  assert.equal((await readReplyFile({
    name: "reply.txt", size: replyFileLimit + 1, type: "text/plain",
    arrayBuffer: () => assert.fail("Oversized file should not be read"),
  })).error, "tooLarge");
});

test("follow-up asks for clarification and carries only explicitly selected reply values", () => {
  const selected = [...hits(englishReply, "reference"), ...hits(englishReply, "deadline").slice(1)];
  const petition = replyFollowUp("en-IN", selected, "2026-12-29");
  assert.equal(petition.reference, "DEMO/26-A");
  assert.equal(petition.recipient, "");
  assert.equal(petition.evidence, "");
  assert.match(petition.description, /“within 7 working days”/);
  assert.doesNotMatch(petition.description, /15 January|photograph|address/);
  assert.match(petition.action, /whether any documents or deadline apply/);
  const generic = replyFollowUp("ta-IN", [], "2026-12-29");
  assert.equal(generic.reference, "");
  assert.match(generic.subject, /தொடர் மனு/);
});
