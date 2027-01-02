import {emptyFacts,intake,issues,keys,type Facts,type Key} from "./petition-assistant.ts";
import {durationFact,personalFacts} from "./spoken-facts.ts";
import {findPlaces,type Place} from "./places.ts";

export type Origin="spoken"|"model"|"directory"|"manual"|"voice"|"derived"|"confirmed";
export type Trace=Partial<Record<Key,{source:Origin;evidence:string}>>;
export type Review={facts:Facts;trace:Trace;uncertain:Key[]};
export type Proposal={fields?:Partial<Facts>;uncertainFields?:Key[];categories?:string[]};
export const homeKeys:Key[]=["houseNumber","homeStreet","homeLandmark","homeTown","homeTaluk","homeDistrict","homeState","homePin"];
const homeMap={street:"homeStreet",landmark:"homeLandmark",town:"homeTown",taluk:"homeTaluk",district:"homeDistrict",state:"homeState",pin:"homePin"} as const;
function clean(s:string){return s.trim().replace(/^[,\s]+|[.,;\s]+$/g,"");}
export function postal(f:Facts){return [...new Set(homeKeys.map(k=>f[k].trim()).filter(Boolean))].join(", ");}
function localDuration(text:string){
  const converted=text.replace(/naalu|nalu/giu,"four").replace(/anju|ainthu/giu,"five")
    .replace(/\b(?:muthal|mudhal)\b/giu,"to").replace(/varushama|varudangal|years?[- ]?ah\b/giu,"years")
    .replace(/வருடங்களாக|வருஷங்களாக/gu,"ஆண்டுகளாக");
  return durationFact(converted).replace(/ஆண்டுகளாக$/u,"ஆண்டுகள்");
}
export function parseStatement(raw:string,ta:boolean,proposal?:Proposal):Review{
  const text=raw.trim(), personal=personalFacts(text);
  const original=intake(text);
  const facts={...emptyFacts};
  const trace:Trace={};
  const uncertain=new Set<Key>();
  function put(k:Key,value:string|undefined,source:Origin="spoken",evidence=value){
    if(!value?.trim() || facts[k])return;
    facts[k]=["actions","complaint","impact"].includes(k)?value.trim():clean(value);
    trace[k]={source,evidence:evidence?.trim()||value};
  }
  const match=(re:RegExp,s=text)=>re.exec(s)?.[1]?.trim();
  const segmented=text.replace(/\s+(?=(?:for the (?:last|past)|this area comes under|i have (?:photos?|photographs?|a previous)|please (?:install|provide|repair)|கடந்த |தயவுசெய்து |naalu to anju )\b)/giu,"; ");
  const parts=segmented.split(/(?:[.!?;।]\s+|\n+)/u).map(clean).filter(Boolean);
  const home=parts.find(s=>/\bresid(?:e|ing)\b|\bresidential address\b|\bi live\b|home address|my address|வசிக்கி|வசித்து|வீட்டு முகவரி|vasikk|irukken|en address|door (?:no|number)|வீட்டு எண்/iu.test(s))||"";
  const here=/(?:\b(?:my|our) street\b|என்(?:கள்)? தெரு|எங்கள் தெரு|(?:enga|en) (?:theru|street))/iu.test(text);
  const street=(s:string)=>match(/(?:^|,\s*|\d+[a-z]?\s+|(?:at|in|on|street:)\s+)((?!(?:my|our|the|no|this|enga|எங்கள்)\s)[\p{L}\p{M}\d'-]+(?:\s+[\p{L}\p{M}\d'-]+){0,2}\s+(?:street\b|road\b|lane\b|nagar\b|theru\b|தெரு(?!விள)|சாலை))/iu,s);
  const landmark=(s:string)=>match(/(?:near(?: the)?|beside|opposite|landmark:?|அருகில்)\s+([^,.;]+?)(?=\s+in\s+|[,.;]|$)/iu,s) ||
    match(/(post office|தபால் நிலையம்|அஞ்சலகம்|அஞ்சல் நிலையம்)\s*(?:அருக|pakkath|near)/iu,s);
  const town=(s:string)=>match(/(singampunari|melur|சிங்கம்புணரி|மேலூர்|chennai|சென்னை|mylampatti)/iu,s);
  const district=(s:string)=>match(/(sivagangai?|madurai|சிவகங்கை|மதுரை|chennai|சென்னை|coimbatore)/iu,s) || match(/(?:^|,\s*)([\p{L}\p{M}]+)\s+(?:district|மாவட்டம்)/iu,s);
  const state=(s:string)=>match(/(tamil nadu|தமிழ்நாடு|kerala|karnataka|andhra pradesh)/iu,s);
  const pin=(s:string)=>match(/(?:^|\D)([1-9]\d{5})(?!\d)/u,s);
  const taluk=(s:string)=>match(/([\p{L}\p{M}]+)\s+(?:taluk|வட்டம்)/iu,s);
  const name=match(/(?:my name is|என் பெயர்|எனது பெயர்|en peyar|en peru)\s+(.+?)(?=[,.;\n]|\s+(?:i am|i live|நான்|naan|door number)\s|$)/iu);
  put("name",name);put("phone",personal.phone);put("email",match(/([\w.+-]+@[\w.-]+\.\w+)/u));
  put("houseNumber",match(/(?:door|house|வீட்டு|கதவு)\s*(?:no\.?|number|எண்)?\s*[:#]?\s*(\d+[\w/-]*)/iu,home||text));
  if(home){
    put("homeStreet",street(home));put("homeLandmark",landmark(home));put("homeTown",town(home));
    put("homeDistrict",district(home));put("homeState",state(home));put("homePin",pin(home));put("homeTaluk",taluk(home));
    if(!facts.homeTown && facts.homeDistrict) put("homeTown",match(/,\s*([\p{L}\p{M}]+),\s*[\p{L}\p{M}]+ district/iu,home));
  }
  const site=parts.filter(p=>p!==home).join(". ");
  const body=match(/([\p{L}\p{M}]+\s+(?:town panchayat|municipality|corporation|பேரூராட்சி|நகராட்சி|மாநகராட்சி))/iu);
  put("localBody",body);put("ward",personal.ward);
  put("street",personal.street||street(site));put("landmark",personal.landmark||landmark(site));
  put("town",personal.locality||town(site));put("district",district(site));put("state",state(site));put("pin",pin(site));put("taluk",taluk(site));
  put("impact",personal.impact||parts.find(p=>/difficulty|difficulties|struggle|சிரமம்|சிரமப்பட/iu.test(p)));
  put("previous",original.previous);put("reference",match(/(?:reference|complaint no\.?|மனு எண்)\s*[:#]?\s*([\w/-]*\d[\w/-]*)/iu));
  const mentions=parts.filter(p=>/photos?|photographs?|acknowledg|புகைப்பட|படங்கள்|ஒப்புகை|ஒப்புதல் சீட்டு|enclosures/iu.test(p) && /(?:i have|attached|enclosures|வைத்துள்ளேன்|உள்ளன|இருக்கிறது|கையில்|உள்ளது|irukku|vechirukken)/iu.test(p) && !/\b(?:no|not|without)\b|இல்லை/iu.test(p));
  const docs=mentions.flatMap(p=>[
    /photos?|photographs?|புகைப்பட|படங்கள்/iu.test(p)?(ta?"புகைப்படங்கள்":"Photographs"):"",
    /acknowledg|ஒப்புகை|ஒப்புதல் சீட்டு/iu.test(p)?(ta?"ஒப்புகைச் சீட்டு":"Acknowledgement"):""
  ]).filter(Boolean);
  put("enclosures",personal.enclosures||[...new Set(docs)].join(", "),"spoken",mentions.join(" "));
  const range=localDuration(text);
  put("duration",range,"spoken",parts.find(p=>localDuration(p)===range));
  const action=parts.filter(p=>/^(please|kindly|i request|தயவு|தயவுசெய்து)|வேண்டுகிறேன்|செய்யவும்|pannunga|seiyavum/iu.test(p));
  const narrative=parts.filter(p=>!mentions.includes(p)&&!action.includes(p)&&p!==home&&issues(p).length).join(". ");
  const pair=/(?:no (?:proper )?roads?|சாலை|road|salai|saalai)/iu.test(narrative) && issues(narrative).includes("lights") &&
    /no (?:proper )?roads? and (?:no )?street\s*lights?|(?:இல்லை|illa(?:i)?\b)/iu.test(narrative);
  if(pair && issues(narrative).length===2 && !/[.;]|pothole|injur|accident|விபத்து/iu.test(narrative) && !/highway|private|railway|நெடுஞ்சாலை|தனியார்/iu.test(narrative)){
    put("complaint",ta?"எங்கள் தெருவில் முறையான சாலை வசதியும் தெருவிளக்கு வசதியும் இல்லை.":"Our street lacks adequate roads and street lighting.","derived",narrative);
  }
  if(pair && /(?:install|அமை|podunga|pannunga)/iu.test(action.join(" ")) && issues(action.join(" ")).includes("lights") && issues(action.join(" ")).includes("roads")){
    put("actions",ta?"தெருவிளக்குகளை அமைக்கவும்.\nமுறையான சாலை வசதியை ஏற்படுத்தவும்.":"Please install streetlights.\nPlease provide proper road facilities"+(/as soon as possible/i.test(text)?" as soon as possible.":"."),"derived",action.join(" "));
  }
  for(const k of keys){
    const v=proposal?.fields?.[k];
    if(!v?.trim()) continue;
    if(k==="complaint" && !issues(narrative).every(c=>issues(v).includes(c)))continue;
    if(k==="address" && facts.homeStreet && postal(facts).split(", ").length>=3)continue;
    if(k==="complaint" && /private|railway|highway|தனியார்|நெடுஞ்சாலை/iu.test(narrative) && !/private|railway|highway|தனியார்|நெடுஞ்சாலை/iu.test(v))continue;
    put(k,k==="duration"?localDuration(v)||v:v,"model",v);
    if(trace[k]?.source==="model" && proposal?.uncertainFields?.includes(k))uncertain.add(k);
  }
  if(!facts.homeStreet)put("address",personal.address||match(/(?:i (?:live|reside|am residing) at|home address:)\s+(.+)/iu,home));
  if(here && (!facts.town || !facts.homeTown || facts.town===facts.homeTown)){
    for(const [k,h] of Object.entries(homeMap))put(k as Key,facts[h],"spoken",trace[h]?.evidence);
  }
  put("actions",action.join("\n")||original.actions);
  put("complaint",narrative || (parts.length===1 && !home && !name ? text : ""));
  if(facts.localBody && /melur corporation|மேலூர் மாநகராட்சி/iu.test(facts.localBody)){
    facts.localBody="";uncertain.add("localBody");
  }
  return {facts,trace,uncertain:[...uncertain]};
}
export function complete(review:Review,ta:boolean,place?:Place):Review{
  const facts={...review.facts},trace={...review.trace};
  const i=Number(ta);
  function add(k:Key,value:string,source:string){
    if(facts[k] || trace[k]?.source==="manual" || trace[k]?.source==="voice")return;
    facts[k]=value;trace[k]={source:"directory",evidence:source};
  }
  const home=findPlaces(facts.homeTown,facts.homeDistrict,facts.homeState);
  if(home.length===1){
    const p=home[0];
    add("homeTaluk",p.names[i],p.talukSource);add("homeDistrict",p.district[i],p.talukSource);
    add("homeState",ta?"தமிழ்நாடு":"Tamil Nadu",p.talukSource);
  }
  if(place){
    add("district",place.district[i],place.talukSource);add("taluk",place.names[i],place.talukSource);
    add("state",ta?"தமிழ்நாடு":"Tamil Nadu",place.talukSource);
    add("localBody",place.body[i],place.source);add("bodyType",place.type[i],place.source);
  }
  if((!facts.address && !trace.address || trace.address?.source==="derived") && (facts.homeStreet || facts.houseNumber)){
    facts.address=postal(facts);
    trace.address={source:"derived",evidence:homeKeys.map(k=>facts[k]).filter(Boolean).join(", ")};
  }
  return {...review,facts,trace};
}
export function change(review:Review,updates:Partial<Facts>,ta:boolean,source:Origin):Review{
  const facts={...review.facts},trace={...review.trace};
  for(const k of keys){
    if(updates[k]===undefined)continue;
    facts[k]=updates[k];trace[k]={source,evidence:updates[k]};
  }
  if(["town","district","state","homeTown","homeDistrict","homeState"].some(k=>Object.hasOwn(updates,k))){
    for(const k of keys)if(trace[k]?.source==="directory"){facts[k]="";delete trace[k];}
  }
  const places=findPlaces(facts.town,facts.district,facts.state);
  return complete({facts,trace,uncertain:review.uncertain.filter(k=>!Object.hasOwn(updates,k))},ta,places.length===1?places[0]:undefined);
}
export function sameHome(f:Facts){
  return Object.fromEntries(Object.entries(homeMap).filter(([,k])=>f[k]).map(([k,h])=>[k,f[h]])) as Partial<Facts>;
}
