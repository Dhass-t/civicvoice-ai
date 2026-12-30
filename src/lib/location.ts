// Require a place cue instead of treating any prepositional phrase as an address.
// This checks specificity, not the existence or ownership of a real-world asset.
const place = /\b(?:road|rd|street|st|lane|avenue|cross|junction|square|crescent|highway|bridge|colony|layout|block|nagar|salai|theru|park|playground|school|college|temple|church|mosque|hospital|market|station|bus stop|bus stand|post office|library|tower|apartments|mall|gate|office|beach|garden|gardens|court|plaza|circle|bypass|flyover|signal|tank|centre|center)\b|(?:தெரு(?!விள)|சாலை|ரோடு|நகர்|நகரில்|பள்ளி|கோவில்|கோயில்|சந்திப்பு|பாலம்|நிலையம்|நிறுத்தம்|சந்தை|பூங்கா|மருத்துவமனை|வளாகம்|குடியிருப்பு|கல்லூரி|மைதானம்|அலுவலகம்|காலனி|வீதி|பகுதி|குளம்|குறுக்கு)/iu;
const namedArea = /^(?:adyar|mylapore|velachery|tambaram|guindy|perambur|egmore|அடையாறு|மயிலாப்பூர்|வேளச்சேரி|தாம்பரம்|கிண்டி|எழும்பூர்)$/iu;
const numbered = /\b(?:nh|sh|ward|sector|plot|door|pole)\s*[-–]?\s*\d+|(?:வார்டு|கம்பம்)\s*[\d௦-௯]+/iu;

export function validLocation(raw: string) {
  const text = raw.normalize().trim().replace(/\s+/gu, " ");
  if (/\b(?:and|but|or)\s+(?:road|street|lane|park)$/iu.test(text)) return false;
  if (namedArea.test(text) || numbered.test(text)) return true;
  const cues = [...text.matchAll(new RegExp(place, "giu"))];
  const last = cues.at(-1);
  if (!last) return false;
  // A bare type ("the road") or an issue description is still insufficient.
  const name = text.slice(0, last.index)
    .replace(/\b(?:the|a|an|our|my|this|that|at|in|on|near|outside|opposite|by|next|to|of|front|middle|side|behind|local|nearby|broken|damaged|bad|is|not|working|failed|out|condition|poor|during|rain|heavy|night|morning|yesterday|today|for|days?)\b|அருகில்|எதிரில்|எங்கள்|இந்த|அந்த|மழையில்|நேற்று|இன்று|பழுது|வில்/giu, " ");
  return /[\p{L}\p{N}]/u.test(name);
}
