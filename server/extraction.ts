import {keys,type Key} from "../src/lib/petition-assistant.ts";

const mapping={
  applicant:{fullName:"name",postalAddress:"address",houseNumber:"houseNumber",street:"homeStreet",landmark:"homeLandmark",
    villageOrTown:"homeTown",district:"homeDistrict",state:"homeState",pincode:"homePin",taluk:"homeTaluk",mobile:"phone",email:"email"},
  affectedLocation:{street:"street",landmark:"landmark",ward:"ward",villageOrTown:"town",district:"district",state:"state",
    pincode:"pin",taluk:"taluk",localBody:"localBody",localBodyType:"bodyType"},
  complaint:{description:"complaint",duration:"duration",reportedImpact:"impact",requestedActions:"actions",
    previousComplaint:"previous",previousComplaintReference:"reference",enclosuresMentioned:"enclosures"}
} as const;
const arrays=new Set(["reportedImpact","requestedActions","enclosuresMentioned"]);
const list={type:"array",items:{type:"string"}};
function object(properties:Record<string,unknown>){
  return {type:"object",properties,required:Object.keys(properties),additionalProperties:false};
}
export const extractionSchema=object({
  ...Object.fromEntries(Object.entries(mapping).map(([group,fields])=>[group,
    object(Object.fromEntries(Object.keys(fields).map(k=>[k,arrays.has(k)?list:{type:["string","null"]}])))])),
  categories:list,uncertainFields:list
});
export const extractionPrompt="Extract all explicit facts from the full Tamil, English or Tanglish transcript. Each non-null string in applicant, affectedLocation and complaint must be an exact contiguous quote in the original language. Use null or [] for unknowns. Quote the full duration range including units. List each requested action and issue. Separate the applicant's residence from the affected site. Do not guess any details, PIN, authority or consequences. categories may contain roads, lights, water, drainage, garbage. uncertainFields uses these field names: "+keys.join(", ");
function exact(value:unknown,names:string[]):asserts value is Record<string,unknown>{
  if(!value || typeof value!=="object" || Array.isArray(value) || Object.keys(value).length!==names.length ||
    names.some(n=>!Object.hasOwn(value,n))) throw Error("schema");
}
export function unpack(value:unknown,transcript:string){
  exact(value,Object.keys(extractionSchema.properties));
  const fields:Partial<Record<Key,string>>={};
  const uncertain=new Set<Key>();
  for(const [group,map] of Object.entries(mapping)){
    const data=value[group];
    exact(data,Object.keys(map));
    for(const [name,key] of Object.entries(map)){
      const raw=data[name];
      const spans=arrays.has(name)?raw:raw===null?[]:[raw];
      if(!Array.isArray(spans)||spans.length>20||spans.some(s=>typeof s!=="string"||!s.trim()||s.length>6000))throw Error("span");
      const quoted=spans.filter(s=>transcript.includes(s));
      if(quoted.length!==spans.length) uncertain.add(key);
      if(quoted.length) fields[key]=[...new Set(quoted)].join(key==="actions"?"\n":", ");
    }
  }
  if(!Array.isArray(value.categories)||!value.categories.every(c=>["roads","lights","water","drainage","garbage"].includes(c)) ||
    !Array.isArray(value.uncertainFields)||!value.uncertainFields.every(k=>keys.includes(k))) throw Error("invalid category or uncertainty");
  // Gemini sometimes marks every omitted field uncertain. Required omissions
  // are handled by the form and optional blanks must not trigger questions.
  for(const k of value.uncertainFields) if(fields[k as Key]) uncertain.add(k);
  return {fields,categories:value.categories,uncertainFields:[...uncertain]};
}
