import type { Draft } from "./draft";

const outside = /\b(?:bbmp|bengaluru|bangalore|karnataka|mysuru|mysore|hyderabad|ghmc|telangana|kerala|kochi|andhra pradesh|mumbai|maharashtra|delhi|kolkata|puducherry|pondicherry|outside tamil nadu)\b|பெங்களூர|கர்நாடக|கேரள|ஹைதராபாத்|புதுச்சேரி|ஆந்திரப் பிரதேசம்|டெல்லி|மும்பை/iu;
const tamilNadu = /^(?:tamil\s*nadu|chennai|madurai|coimbatore|tiruchirappalli|trichy|salem|tiruvallur|chengalpattu|kanchipuram|தமிழ்நாடு|சென்னை|மதுரை|கோயம்புத்தூர்|கோவை|திருச்சி|சேலம்|திருவள்ளூர்|செங்கல்பட்டு|காஞ்சிபுரம்)(?: district| மாவட்டம்)?$/iu;
export const corporation = /^(gcc|(?:greater )?chennai corporation|(?:பெருநகர )?சென்னை மாநகராட்சி)$/iu;

export function jurisdiction({district, authority, location, description}: Pick<Draft, "district" | "authority" | "location" | "description">) {
  // Known conflicts take precedence. Never infer Tamil Nadu from an unrecognized district.
  if ([district, authority, location, description].some(value => outside.test(value.normalize()))) return "unsupported";
  if (!district.trim() && !authority.trim()) return "missing";
  if (district.trim()) return tamilNadu.test(district.trim()) ? "supported" : "unknown";
  return corporation.test(authority.trim()) ? "supported" : "unknown";
}
