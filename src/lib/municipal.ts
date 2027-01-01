import directory from "./directory.json" with {type:"json"};
const normal = (s: string) => s.normalize().trim().toLowerCase().replace(/\s+தான்[.!]?$/, "");
export function municipalCandidate(text: string, exact = true) {
  const query = normal(text);
  const matches = directory.entries.filter(entry => entry.authorityType === "municipality" && entry.aliases?.some(alias => exact
    ? query === normal(alias)
    : (" "+query+" ").includes(" "+normal(alias)+" ") || query.split(/[.,;!?]/).some(part => part.trim() === normal(alias))));
  return matches.length === 1 ? matches[0] : undefined;
}
