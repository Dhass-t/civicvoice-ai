// Recognition guides a follow-up. Only verified routing rules select a recipient.
const kinds = [
  ["village","Village panchayat","கிராம ஊராட்சி",/village panchayat|கிராம ஊராட்சி/iu],
  ["union","Panchayat union","ஊராட்சி ஒன்றியம்",/panchayat union|block development|ஊராட்சி ஒன்றியம்/iu],
  ["town","Town panchayat","பேரூராட்சி",/town panchayat|பேரூராட்சி/iu],
  ["collector","Collectorate","மாவட்ட ஆட்சியரகம்",/collector(?:ate)?|மாவட்ட ஆட்சியர்/iu],
  ["taluk","Taluk office","வட்டாட்சியர் அலுவலகம்",/taluk|tahsildar|வட்டாட்சியர்/iu],
  ["power","Electricity distribution","மின் விநியோகம்",/electricity board|tnpdcl|tangedco|domestic power|மின்வாரியம்|மின்தடை/iu],
  ["highways","Highways","நெடுஞ்சாலைத் துறை",/highway|நெடுஞ்சாலை/iu],
  ["water","Water board","குடிநீர் வாரியம்",/water board|metrowater|குடிநீர் வாரியம்/iu],
  ["welfare","Welfare department","நலத்துறை",/welfare department|நலத்துறை/iu],
  ["municipality","Municipality","நகராட்சி",/municipality|(?<!மா)நகராட்சி/iu],
  ["corporation","Municipal corporation","மாநகராட்சி",/corporation|மாநகராட்சி/iu],
] as const;

export function authorityKinds(text:string) {
  return kinds.filter(([, , ,pattern])=>pattern.test(text));
}
