// Instance-based learning. These short, labelled training examples are synthetic.
// No citizen inputs are retained. The model can suggest a category, never a route.
const samples = {
  water: ["drinking water", "standpipe", "dry taps", "taps are dry", "tap ran dry", "தண்ணி வரல", "குடிதண்ணி", "குடிநீர்", "தண்ணி வரவேயில்ல", "thanni varla", "kudithanni"],
  lights: ["streetlight", "streetlamps", "lamp post", "theru vilakku", "theru velakku", "streetlite", "தெருவிளக்கு", "தெருலைட்", "தெரு லைட்டுகள்", "விளக்கு எரியல"],
  roads: ["potholes", "pothole", "road cracks", "broken pavement", "road damage", "road pallam", "ரோட்ல பள்ளம்", "சாலை குண்டும்", "சாலை பள்ளம்", "ரோடு மோசம்"],
  garbage: ["garbage", "rubbish", "dustbin", "overflowing bins", "uncollected waste", "குப்பை", "குப்ப வண்டி", "குப்ப அள்ளல", "kuppai", "kuppa edukala"],
  drainage: ["sewerage", "sewage", "manhole", "wastewater", "stormwater", "drainage", "saakkadai", "sakkadai", "சாக்கடை", "கழிவுநீர்", "வடிகால்"],
};

function grams(value: string) {
  const padded = "^" + value + "$";
  const features = new Set<string>();
  for (let i = 0; i + 2 < padded.length; i++) features.add(padded.slice(i, i + 3));
  return features;
}

const training = Object.entries(samples).flatMap(([label, texts]) =>
  texts.map(text => ({label, example: text, features: grams(text.normalize())})));

export function predict(text: string) {
  const words = text.toLowerCase().normalize().match(/[\p{L}\p{M}]+/gu) ?? [];
  if (words.length > 60) return [];
  const generic = /^(?:street|streets|road|roads|water|lane|light|lights|lamp|தெரு|தண்ணி|தண்ணீர்|சாலை)$/u;
  const scores = new Map<string, number>();
  for (let i = 0; i < words.length; i++) {
    for (const width of [1, 2]) {
      if (i + width > words.length) continue;
      const phrase = words.slice(i, i + width).join(" ");
      if (generic.test(phrase) || phrase.length < 5 || phrase.length > 32) continue;
      const query = grams(phrase);
      for (const {label, example, features} of training) {
        let common = 0;
        for (const gram of features) if (query.has(gram)) common++;
        // Do not infer a lamp failure from a bare address or match just one
        // shared word of a two-word example (e.g. "street" or "water").
        if (width === 1 && example.split(" ").length > 1 && example.split(" ").includes(phrase)) continue;
        if (width === 2 && !example.includes(" ")) continue;
        const cosine = common / Math.sqrt(features.size * query.size);
        if (cosine >= 0.58 && cosine > (scores.get(label) ?? 0)) scores.set(label, cosine);
      }
    }
  }
  return [...scores.keys()];
}
