import { createHmac } from "node:crypto";
import { emptyFacts, keys, retrieve } from "../src/lib/petition-assistant.ts";
import { personalFacts } from "../src/lib/spoken-facts.ts";

export function redact(text:string) {
  const personal=personalFacts(text);
  for(const value of [personal.name,personal.address,personal.phone,personal.pin]){
    if(value) text=text.replaceAll(value,"[private]");
  }
  return text.replace(/\S+@\S+|\+?\d[\d ()-]{8,}\d/g,"[private]");
}

export function prepare(stage:string,input:string){
  const data=JSON.parse(input);
  const language=data.language==="Tamil"?"Tamil":"English";
  if(stage==="extract" && typeof data.text==="string" && data.text.trim() && data.text.length<=16000)
    return {language,text:data.fullTranscriptConsent===true?data.text:redact(data.text)};
  if(!data.facts || data.asset!==true || data.confirmed!==true) throw Error("confirmation");
  const facts={...emptyFacts};
  for(const k of keys){
    if(["name","address","phone","pin","previous","reference","enclosures","houseNumber","email","homeStreet","homeLandmark","homeTown","homeTaluk","homeDistrict","homePin","homeState"].includes(k))continue;
    const value=data.facts[k];
    if(typeof value!=="string" || value.length>6000)throw Error("field");
    facts[k]=redact(value);
  }
  const recipient=retrieve(facts,true,language==="Tamil");
  if(!recipient)throw Error("authority");
  if(stage==="authority")return {recipient};
  if(stage==="draft")return {language,facts,recipient};
  if(stage!=="review" || typeof data.original!=="string" || !Array.isArray(data.paragraphs) ||
    !data.paragraphs.length || data.paragraphs.length>6 || !data.paragraphs.every((p:unknown)=>typeof p==="string" && p.length<=2400))throw Error("review");
  return {language,facts,recipient,original:redact(data.original),paragraphs:data.paragraphs.map(redact)};
}

// One atomic counter shared by all regions. Keys expire and contain no raw IP.
export async function allowCloud(ip:string,send=fetch){
  const url=process.env.UPSTASH_REDIS_REST_URL;
  const token=process.env.UPSTASH_REDIS_REST_TOKEN;
  if(!url?.startsWith("https://") || !token)return false;
  const minute=Math.floor(Date.now()/60000);
  const key=createHmac("sha256",token).update(ip+":"+minute).digest("hex");
  const response=await send(url+"/multi-exec",{method:"POST",redirect:"error",
    headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:JSON.stringify([["INCR",key],["EXPIRE",key,120]]),signal:AbortSignal.timeout(2500)});
  if(!response.ok)return false;
  const result=await response.json();
  return Number.isInteger(result[0]?.result) && result[0].result<=6 && result[1]?.result===1;
}
