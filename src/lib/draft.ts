export type Language = "en-IN" | "ta-IN";
export type Draft = {
  description: string;
  location: string;
  category: string;
};
export const fields = ["description", "location", "category"] as const;
export const emptyDraft: Draft = { description: "", location: "", category: "" };
export const categories = [
  "water", "lights", "roads", "garbage", "drainage", "unsure",
] as const;

export function missingFields(draft: Draft) {
  return fields.filter((field) => !draft[field].trim());
}
