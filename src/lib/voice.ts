import type { Field, Language } from "./draft";

const commands = {
  yes: ["yes", "ஆம்", "ஆமாம்"], no: ["no", "இல்லை"],
  repeat: ["repeat", "say again", "மீண்டும் சொல்லுங்கள்"],
  correct: ["correct", "correct that", "திருத்த வேண்டும்"],
  next: ["continue", "தொடரவும்"], stop: ["stop", "நிறுத்து"],
  back: ["go back", "back", "பின்னால் செல்லவும்"],
  skip: ["skip", "தவிர்க்கவும்"],
} as const;

export type Command = keyof typeof commands;
export const normalizeSpeech = (text: string) => text.normalize().trim().toLowerCase()
  .replace(/[.!?।]+$/u, "").trim().replace(/\s+/gu, " ");

// Exact utterances only, never run this on dictated complaint facts.
export function commandFor(text: string): Command | undefined {
  const input = normalizeSpeech(text);
  return (Object.keys(commands) as Command[]).find(key => commands[key].some(word => word === input));
}

export function spokenChoice(text: string, labels: string[]) {
  const input = normalizeSpeech(text);
  const numbers = [
    ["one", "ஒன்று", "ஒன்னு"], ["two", "இரண்டு", "ரெண்டு"], ["three", "மூன்று"],
    ["four", "நான்கு"], ["five", "ஐந்து"], ["six", "ஆறு"], ["seven", "ஏழு"],
    ["eight", "எட்டு"], ["nine", "ஒன்பது"],
  ];
  return labels.findIndex((label, index) => normalizeSpeech(label) === input ||
    String(index + 1) === input || numbers[index]?.includes(input));
}

export type Prompt = Field | "welcome" | "commands" | "approval";
// Register only reviewed recordings of fixed Tamil instructions in public/audio/ta/.
const recordings: Partial<Record<Prompt, string>> = {};
export function promptUrl(language: Language, key?: Prompt) {
  const file = language === "ta-IN" && key && recordings[key];
  return file && /^[a-z0-9-]+\.mp3$/.test(file) ? "/audio/ta/" + file : undefined;
}
