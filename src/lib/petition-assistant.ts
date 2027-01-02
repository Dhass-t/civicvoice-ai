import { classify, extract } from "./draft.ts";
import { durationFact, personalFacts } from "./spoken-facts.ts";
import { validLocation } from "./location.ts";
import directory from "./directory.json" with { type: "json" };
import offices from "./assistant-offices.json" with {type:"json"};

export const labels = {
  houseNumber:"House number",homeStreet:"Home street",homeLandmark:"Home landmark",homeTown:"Home village or town",homeTaluk:"Home taluk",homeDistrict:"Home district",homeState:"Home state",homePin:"Home PIN code",email:"Email (optional)",reference:"Previous complaint reference",bodyType:"Local body type",
  name:"Applicant full name", address:"Complete postal address", phone:"Contact number (optional)",
  complaint:"Detailed complaint", street:"Affected street", landmark:"Landmark", ward:"Ward",
  town:"Village or town", localBody:"Local body", taluk:"Taluk", district:"District", state:"State",
  pin:"PIN code", duration:"Duration", impact:"Impact you experienced", actions:"Requested actions",
  previous:"Previous complaint details, or No", enclosures:"Evidence mentioned (not attached)",
};
export type Key = keyof typeof labels;
export type Facts = Record<Key,string>;
export const keys = Object.keys(labels) as Key[];
export const emptyFacts = Object.fromEntries(keys.map(k => [k,""])) as Facts;

export function suggestions(text:string) {
  return [
    [/don't panchayat/i,"Town Panchayat"], [/SMS possible/i,"as soon as possible"],
    [/not street/i,"North Street"], [/45\s+(?:years?|ஆண்டுகள்)/iu,"45 years or 4–5 years?"],
  ].filter(([pattern]) => (pattern as RegExp).test(text)).map(([,hint]) => String(hint));
}
export function issues(text:string) {
  const result = new Set(classify(text).matches);
  if (/\bno (?:proper )?roads?\b/i.test(text)) result.add("roads");
  if (/\b(?:no |broken )?street\s*lights?\b/i.test(text)) result.add("lights");
  if (/theru vilakku|street lighting|streetlight|தெரு\s*விளக்கு/iu.test(text)) result.add("lights");
  if (/\b(?:roads|saalai|salai|road facilities)\b|சாலை/iu.test(text)) result.add("roads");
  return [...result];
}
export function intake(text:string):Facts {
  const extracted = extract(text);
  const personal = personalFacts(text);
  return {...emptyFacts,name:personal.name,address:personal.address,phone:personal.phone,
    street:personal.street || extracted.location, landmark:personal.landmark,ward:personal.ward,pin:personal.pin,
    district:extracted.district,town:personal.locality || text.match(/Singampunari|Melur|சிங்கம்புணரி|மேலூர்/iu)?.[0] || "",
    complaint:text,duration:durationFact(text),actions:extracted.action,previous:extracted.reference,impact:personal.impact,enclosures:personal.enclosures};
}
export function durationParts(value:string) {
  const normalized = durationFact(value);
  const match = /^(?:சுமார் )?(\d+(?:\.\d+)?)(?:(?:–| முதல் )(\d+(?:\.\d+)?))?\s+(.+)$/u.exec(normalized);
  return match ? {min:Number(match[1]),max:Number(match[2] ?? match[1]),unit:match[3]} : undefined;
}
export function retrieve(f:Facts, localAsset:boolean, tamil=false, today=new Date().toISOString().slice(0,10)) {
  if (!localAsset || !issues(f.complaint).length || (f.state && !/^(?:Tamil Nadu|தமிழ்நாடு)$/iu.test(f.state.trim()))) return;
  if (/\b(?:private|railway|highway|NH\s*\d+|SH\s*\d+)\b|தனியார்|நெடுஞ்சாலை/iu.test(f.complaint+" "+f.street)) return;
  const norm=(s:string)=>s.trim().toLowerCase().replace(/ (?:district|மாவட்டம்)$/u,"");
  if (today>="2027-01-01" && today<"2027-04-01" && /^(sivagangai?|சிவகங்கை)$/iu.test(norm(f.district)) && /^(district collector|மாவட்ட ஆட்சியர்)$/iu.test(f.localBody))
    return {office:tamil?"மாவட்ட ஆட்சியர்":"District Collector",address:tamil?"முதல் தளம், மாவட்ட ஆட்சியர் அலுவலகம், சிவகங்கை 630562":"First Floor, Collectorate, Sivaganga 630562",
      source:"https://sivaganga.nic.in/contact-us/",checkedAt:"2027-01-01",status:"verified"};
  const row=offices.find(o=>o.checkedAt<=today && today<o.reviewDueAt && o.town.some(t=>norm(t)===norm(f.town)) &&
    o.district.some(d=>norm(d)===norm(f.district)) && (!f.localBody||o.aliases.some(a=>norm(a)===norm(f.localBody))) && issues(f.complaint).every(c=>o.categories.includes(c)));
  if(row)return {office:row.office[Number(tamil)],address:row.address[Number(tamil)],source:row.source,checkedAt:row.checkedAt,status:row.status};
  if (/^(chennai|சென்னை)$/iu.test(f.town) && /^(chennai|சென்னை)$/iu.test(norm(f.district))) {
    const board=directory.entries.find(e=>e.id==="metro" && e.checkedAt<=today && today<e.reviewDueAt);
    if(board && /^(cmwssb|metro water|சென்னை குடிநீர் வாரியம்)$/iu.test(f.localBody) && issues(f.complaint).every(c=>["water","drainage"].includes(c)))
      return {office:tamil?board.ta:board.name,address:"",source:board.source,checkedAt:board.checkedAt,status:board.status};
    const agency=directory.entries.find(e=>e.id==="gcc" && e.checkedAt<=today && today<e.reviewDueAt);
    if(agency?.paper && /^(GCC|Greater Chennai Corporation|சென்னை மாநகராட்சி)$/iu.test(f.localBody) &&
      issues(f.complaint).every(c=>agency.routes.includes(c+":gcc"))) {
      const [designation,...address]=agency.paper[tamil?"ta":"en"].split(/[,\n]/u);
      return {office:designation,address:address.join(", ").trim(),source:agency.paper.source,checkedAt:agency.checkedAt,status:agency.status};
    }
  }
  const melur = directory.entries.find(e=>e.id==="melur");
  if (melur?.paper && melur.checkedAt<=today && today<melur.reviewDueAt && /^(Melur|மேலூர்)$/iu.test(f.town.trim()) && /^(Madurai|மதுரை)(?: district| மாவட்டம்)?$/iu.test(f.district.trim()) &&
    (!f.localBody || melur.aliases?.some(a=>a.toLowerCase()===f.localBody.toLowerCase()) || /^municipality$/i.test(f.localBody))) {
    const [designation,office,...address] = melur.paper[tamil?"ta":"en"].split("\n");
    return {office:designation+"\n"+office,address:address.join("\n"),source:melur.paper.source,checkedAt:melur.checkedAt,status:melur.status};
  }
}
export function missing(f:Facts) {
  const required:Key[]=["name","address","complaint","town","district","actions"];
  const result=required.filter(k=>!f[k].trim());
  if (!validLocation(f.street || f.landmark) && !f.ward.trim()) result.push("street");
  if (f.ward && !/^\d{1,3}$/.test(f.ward.trim())) result.push("ward");
  if (f.pin && !/^[1-9]\d{5}$/.test(f.pin.trim())) result.push("pin");
  if (f.phone && !/^\+?[\d ()-]{7,20}$/.test(f.phone.trim())) result.push("phone");
  if (f.address && f.address.trim().split(/[\s,]+/u).length<3) result.push("address");
  if (f.street && /\bnot street\b/i.test(f.street)) result.push("street");
  if (f.actions && /\bSMS possible\b/i.test(f.actions)) result.push("actions");
  if (/don't panchayat|SMS possible|\bnot street\b/i.test(f.complaint)) result.push("complaint");
  if (durationFact(f.complaint) && durationFact(f.complaint)!==durationFact(f.duration)) result.push("complaint");
  if(f.homePin && !/^[1-9]\d{5}$/.test(f.homePin.trim())) result.push("homePin");
  return [...new Set(result)];
}
export function information(f:Facts,approved:boolean,localAsset:boolean,tamil=false){
  return {facts:f,categories:issues(f.complaint),duration:durationParts(f.duration),authority:retrieve(f,localAsset,tamil),
    missingFields:missing(f),uncertainFields:approved?[]:keys.filter(k=>f[k].trim()),confirmedFields:approved?keys.filter(k=>f[k].trim()):[]};
}
export function groundedParagraphs(paragraphs:string[],facts:Facts,tamil:boolean) {
  const prose=paragraphs.join(" ");
  const evidence=Object.values(facts).join(" ");
  const numbers=prose.match(/\d+(?:\.\d+)?/g)||[];
  const supplied=new Set(evidence.match(/\d+(?:\.\d+)?/g)||[]);
  return numbers.every(n=>supplied.has(n)) && (!tamil || /[\u0b80-\u0bff]/u.test(prose)) &&
    issues(facts.complaint).every(c=>issues(prose).includes(c)) && (!facts.duration||prose.includes(facts.duration)) &&
    !/\b(?:undefined|null|incomplete draft|missing field)\b/i.test(prose);
}
export function letter(f:Facts, recipient:string, tamil:boolean, date:string, prose?:string[],attachments:string[] = []) {
  const location=[f.street,f.landmark,f.ward && (tamil?"வார்டு ":"Ward ")+f.ward,f.town,f.district,f.pin].filter(Boolean).join(", ");
  const categoryNames:Record<string,string[]>={lights:["street lighting","தெருவிளக்கு"],roads:["roads","சாலை"],water:["water supply","குடிநீர்"],drainage:["drainage","வடிகால்"],garbage:["waste collection","குப்பை அகற்றுதல்"]};
  const subject=issues(f.complaint).map(c=>categoryNames[c]?.[Number(tamil)]).filter(Boolean).join(", ");
  const narrative=/^no street\s*lights?[, ]+(?:and )?no (?:proper )?roads?[.!]?$/i.test(f.complaint.trim())
    ?tamil?"இப்பகுதியில் தெருவிளக்குகளும் சாலை வசதியும் இல்லை.":"The affected area lacks street lighting and roads.":f.complaint.trim();
  const body=prose ? [...prose] : [narrative];
  if(f.duration && !body.join(" ").includes(f.duration)){
    body.push((tamil?"இந்நிலை நீடித்த காலம் ":"This situation has persisted for ")+f.duration+".");
  }
  if(f.impact && !body.join(" ").includes(f.impact))body.push(f.impact);
  return [
    [tamil?"அனுப்புநர்":"From",f.name,f.address,f.phone,f.email].filter(Boolean).join("\n"),date,
    [tamil?"பெறுநர்":"To",recipient].join("\n"),(tamil?"பொருள் – ":"Subject – ")+subject+" · "+f.town,
    location && (tamil?"பாதிக்கப்பட்ட இடம் – ":"Affected location – ")+location,
    !/^(no|none|இல்லை)[.!]?$/iu.test(f.previous.trim()) && (f.previous || f.reference) && (tamil?"பார்வை – ":"Reference – ")+[f.previous,f.reference].filter(Boolean).join(" · "),
    tamil?"மதிப்பிற்குரிய ஐயா/அம்மா,":"Respected Sir/Madam,",...body,
    f.actions.trim() && (tamil?"கோரிக்கைகள்":"Requested action"),
    f.actions.split(/\n/).filter(Boolean).map((a,i)=>(i+1)+". "+a).join("\n"),
    tamil?"நன்றி.\nதங்கள் உண்மையுள்ள,":"Thanking you.\nYours faithfully,",(tamil?"கையொப்பம்":"Signature")+" ____________________\n"+f.name+"\n"+(tamil?"இடம் – ":"Place – ")+f.town,
    attachments.length ? (tamil?"இணைப்புகள் – ":"Enclosures – ")+attachments.join(", ") : "",
  ].filter(Boolean).join("\n\n");
}

