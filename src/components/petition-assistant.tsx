"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {VoiceGuide} from "./capture";
import {emptyFacts,intake,issues,keys,labels,letter,missing,retrieve,suggestions,groundedParagraphs,type Facts,type Key} from "../lib/petition-assistant";
import {petitionPdf} from "../lib/pdf-download";

const tamilLabels:Record<Key,string>={name:"முழுப் பெயர்",address:"முழு அஞ்சல் முகவரி",phone:"தொடர்பு எண்",complaint:"புகார் விவரம்",street:"தெரு",landmark:"அடையாள இடம்",ward:"வார்டு",town:"ஊர்",localBody:"உள்ளாட்சி அமைப்பு",taluk:"வட்டம்",district:"மாவட்டம்",state:"மாநிலம்",pin:"அஞ்சல் எண்",duration:"கால அளவு",impact:"ஏற்பட்ட பாதிப்பு",actions:"கோரிக்கைகள்",previous:"முந்தைய மனு விவரம் அல்லது இல்லை",enclosures:"இணைப்புகள்"};
function save(blob:Blob,name:string){
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export function PetitionAssistant(){
  const [voiceBusy,setVoiceBusy]=useState(false);
  const [ta,setTa]=useState(false),[raw,setRaw]=useState(""),[facts,setFacts]=useState<Facts>(),[field,setField]=useState<Key>("complaint");
  const [configured,setConfigured]=useState("deterministic"),[consent,setConsent]=useState(false),[asset,setAsset]=useState(false);
  const [confirmed,setConfirmed]=useState(false),[approved,setApproved]=useState(false),[preview,setPreview]=useState(""),[busy,setBusy]=useState(false);
  const [status,setStatus]=useState(""),[tokens,setTokens]=useState(0);
  const [warnings,setWarnings]=useState<string[]>([]);
  const controls=useRef<HTMLElement>(null);
  const [hints,setHints]=useState<string[]>([]);
  const [durationChecked,setDurationChecked]=useState(false);
  const t=(en:string,tm:string)=>ta?tm:en;
  useEffect(()=>{
    fetch("/api/petition/").then(r=>r.json()).then(v=>{if(["gemini","ollama","lmstudio"].includes(v.configured))setConfigured(v.configured);}).catch(()=>{});
  },[]);
  const recipient=facts&&retrieve(facts,asset,ta);
  const pending=facts?missing(facts):[];
  const durationQuestion=!!facts && /^45 (years?|ஆண்டுகள்)$/iu.test(facts.duration.trim())&&!durationChecked;
  function edit(k:Key,value:string){setFacts(f=>({...f||emptyFacts,[k]:value}));setConfirmed(false);setApproved(false);setPreview("");}
  async function ask(stage:string,input:unknown){
    if(!consent||configured==="deterministic")return;
    try{
      const r=await fetch("/api/petition/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({stage,input:JSON.stringify(input),transcript:stage==="extract"?raw:"",consent:true})});
      const answer=await r.json();
      if(!answer.result){setStatus("Deterministic · "+(answer.reason||"unavailable"));return;}
      setTokens(n=>n+(answer.tokens||0));setStatus(answer.provider+" · "+answer.model);return answer.result;
    }catch{setStatus("Deterministic · provider unavailable");}
  }
  async function analyse(){
    if(!raw.trim()||busy)return;
    setBusy(true);
    try{
      const base=intake(raw), proposed=await ask("extract",{text:raw,language:ta?"Tamil":"English"});
      setHints([proposed?.normalized,proposed?.translation,proposed?.categories?.join(", "),proposed?.question].filter(Boolean));
      const detail=proposed?.fields?.complaint;
      const keepsIssues=typeof detail==="string" && issues(raw).every(c=>issues(detail).includes(c));
      const next={...base,...proposed?.fields,complaint:keepsIssues?detail:base.complaint};
      setFacts(next);setField(missing(next)[0]||"complaint");
    }finally{setBusy(false);}
  }
  async function compose(){
    if(preview||!facts||!recipient||pending.length||!confirmed||durationQuestion||busy)return;
    setBusy(true);setWarnings([]);setApproved(false);
    try{
      const to=[recipient.office,recipient.address].filter(Boolean).join("\n");
      const date=new Intl.DateTimeFormat(ta?"ta-IN":"en-IN",{dateStyle:"long"}).format(new Date());
      const shared={...facts,name:"",address:"",phone:"",pin:""};
      const data={language:ta?"Tamil":"English",facts:shared,confirmed,asset,original:raw};
      const base=letter(facts,to,ta,date);
      const draft=await ask("draft",data);
      if(draft?.paragraphs){
        const candidate=letter(facts,to,ta,date,draft.paragraphs);
        const review=await ask("review",{...data,paragraphs:draft.paragraphs});
        const grounded=groundedParagraphs(draft.paragraphs,facts,ta);
        if(review?.isValid&&grounded){
          setWarnings([...review.warnings,...review.suggestedCorrections]);setPreview(candidate);return;
        }
        setWarnings([...(review?.errors||[]),...(review?.unsupportedClaims||[]),...(review?.missingFields||[])]);
        setStatus("Deterministic · AI draft did not pass review");
      }
      setPreview(base);
    }finally{setBusy(false);}
  }
  async function download(){if(!approved||!preview)return;try{save(await petitionPdf(preview),"petition.pdf");}catch{setStatus("PDF unavailable. Use Print / Save as PDF.");}}
  const title=t("Petition assistant","மனு உதவியாளர்");
  return <main className="assistant-page" lang={ta?"ta":"en"}><section ref={controls} className="assistant-controls">
    <Link href="/">← CivicVoice AI</Link><h1>{title}</h1>
    <fieldset disabled={busy}><legend>{t("Petition language","மனு மொழி")}</legend>
    <fieldset disabled={voiceBusy}>
    <select aria-label="Language" disabled={!!preview} value={ta?"ta":"en"} onChange={e=>{setTa(e.target.value==="ta");setConfirmed(false);}}><option value="en">English</option><option value="ta">தமிழ்</option></select>
    {configured!=="deterministic"&&<label><input type="checkbox" checked={consent} disabled={!!facts} onChange={e=>setConsent(e.target.checked)}/> {t("Send this transcript and complaint details to "+configured+" for translation, drafting and review. Omit private details. Google may use free tier inputs for product improvement.","மொழிபெயர்ப்பு, மனு தயாரிப்பு மற்றும் சரிபார்ப்புக்கு புகாரை "+configured+" சேவைக்கு அனுப்ப ஒப்புக்கொள்கிறேன். தனிப்பட்ட தகவல்களைத் தவிர்க்கவும். இலவச சேவையில் Google தகவல்களைப் பயன்படுத்தலாம்.")}</label>}
    <p role="status">{status||"Deterministic"}{tokens>0&&" · "+tokens+" tokens"}</p>
    <label>{t("Original complaint","அசல் புகார்")}<textarea maxLength={6000} value={raw} readOnly={!!facts} onChange={e=>setRaw(e.target.value)}/></label>
    {!facts&&<button disabled={!raw.trim()} onClick={analyse}>{t("Review facts","விவரங்களைச் சரிபார்")}</button>}
    {facts&&<>
      {hints.map((hint,i)=><p key={i}>{t("Suggestion","பரிந்துரை")} · {hint}</p>)}
      {suggestions(raw).map(s=><p key={s}>{t("Please check","சரிபார்க்கவும்")} · {s}</p>)}
      {durationQuestion&&<div><p>{t("Did you mean 45 years or 4–5 years?","45 ஆண்டுகளா அல்லது 4–5 ஆண்டுகளா?")}</p>
        {["45","4–5"].map(n=><button key={n} onClick={()=>{edit("duration",n+t(" years"," ஆண்டுகள்"));setDurationChecked(true);}}>{n}</button>)}</div>}
      <p>{issues(facts.complaint).join(" · ")}</p>
      {keys.map(k=><div key={k}><label htmlFor={"fact-"+k}>{ta?tamilLabels[k]:labels[k]}</label><textarea id={"fact-"+k} value={facts[k]} maxLength={2400} onFocus={()=>setField(k)} onChange={e=>edit(k,e.target.value)}/></div>)}
      <label><input type="checkbox" checked={asset} onChange={e=>{setAsset(e.target.checked);setPreview("");setConfirmed(false);setApproved(false);}}/>{t("I confirm that the affected assets belong to this local body.","பாதிக்கப்பட்ட வசதிகள் இந்த உள்ளாட்சி அமைப்பிற்குச் சொந்தமானவை.")}</label>
      <p>{recipient?<><strong>{recipient.office}</strong> {recipient.address||t("Postal address unverified","அஞ்சல் முகவரி சரிபார்க்கப்படவில்லை")} <a href={recipient.source}>{t("Official record","அரசு ஆதாரம்")}</a></>:t("A matching verified office is required.","சரிபார்க்கப்பட்ட அலுவலகம் தேவை.")}</p>
      {pending.length>0&&<p>{t("Please provide","தேவையான விவரம்")} · {ta?tamilLabels[pending[0]]:labels[pending[0]]}</p>}
      <label><input type="checkbox" disabled={!!pending.length||!recipient||durationQuestion} checked={confirmed} onChange={e=>{setConfirmed(e.target.checked);setPreview("");setApproved(false);}}/>{t("I checked every fact, correction, duration and recipient shown above.","மேலுள்ள விவரங்கள், கால அளவு மற்றும் பெறுநரைச் சரிபார்த்தேன்.")}</label>
      <button onClick={compose} disabled={!confirmed}>{t("Prepare petition","மனுவைத் தயாரி")}</button>
      <button onClick={()=>save(new Blob(["DRAFT\n"+JSON.stringify({original:raw,facts},null,2)],{type:"text/plain"}),"petition-draft.txt")}>{t("Save incomplete draft","வரைவைச் சேமி")}</button>
    </>}
    </fieldset>
    {warnings.map((s,i)=><p key={i}>{s}</p>)}
    {!facts && !ta && <p>Speaking Tamil? Select தமிழ் under Petition language before recording.</p>}
    {!facts && ta && <p>ஆங்கிலத்தில் பேச விரும்பினால் மனு மொழியில் English என்பதைத் தேர்ந்தெடுக்கவும்.</p>}
    <VoiceGuide language={ta?"ta-IN":"en-IN"} readings={(preview?[preview,...preview.split("\n\n")]:[facts?(ta?tamilLabels[field]:labels[field]):title]).map((text,i)=>({text,id:String(i),label:i?String(i):title}))}
      onBusy={setVoiceBusy} maxLength={facts?2400:6000} complaint={!facts ? raw : !preview && field==="complaint" ? facts.complaint : undefined}
      update={preview?undefined:facts?v=>{
        edit(field,v);setField(missing({...facts,[field]:v})[0]||field);
      }:setRaw} onCommand={(command,text)=>{
        if(/^(start again|மீண்டும் தொடங்கு)$/iu.test(text)){location.reload();return title;}
        if(preview&&/^(read petition|மனுவை வாசி)$/iu.test(text)){window.setTimeout(()=>controls.current?.querySelector<HTMLButtonElement>(".speech-playback button")?.click(),250);return title;}
        if(facts&&/^(add another complaint|மற்றொரு புகார் சேர்)$/iu.test(text)){setPreview("");setConfirmed(false);setApproved(false);setField("complaint");return title;}
        if(preview&&/^(?:download|பதிவிறக்கு)$/iu.test(text)&&approved){void download();return title;}
        if(preview&&recipient?.address&&(command==="yes"||/^(confirm|உறுதி)$/iu.test(text))){setApproved(true);return title;}
        if(!facts&&raw&&(command==="next"||command==="yes")){void analyse();return title;}
        if(facts&&!preview&&!pending.length&&recipient&&!durationQuestion&&(command==="yes"||/^(confirm|உறுதி)$/iu.test(text))){
          if(confirmed)void compose();else setConfirmed(true);return title;
        }
        if(command==="back"){setPreview("");setApproved(false);setConfirmed(false);return title;}
        if(facts&&/^(change address|change duration|முகவரியை மாற்று|கால அளவை மாற்று)$/iu.test(text)){setField(/address|முகவரி/i.test(text)?"address":"duration");setPreview("");setApproved(false);setConfirmed(false);return title;}
        return undefined;
      }}/>
    {preview&&<><label><input type="checkbox" disabled={!recipient?.address} checked={approved} onChange={e=>setApproved(e.target.checked)}/>{t("I reviewed the complete petition and approve this copy.","முழு மனுவையும் சரிபார்த்து ஒப்புக்கொள்கிறேன்.")}</label>
      <button disabled={!approved} onClick={download}>{t("Download PDF","PDF பதிவிறக்கு")}</button>
      <button disabled={!approved} onClick={()=>window.print()}>{t("Print / Save searchable PDF","அச்சிடு / தேடக்கூடிய PDF சேமி")}</button></>}
    {facts&&<button disabled={voiceBusy} onClick={()=>location.reload()}>{t("Start again","மீண்டும் தொடங்கு")}</button>}
    </fieldset></section>
    {preview&&<article data-final={approved} className="assistant-letter">{preview.split("\n\n").map((p,i)=><p key={i}>{/^(Subject|பொருள்)/.test(p)?<strong>{p}</strong>:p}</p>)}</article>}
    </main>;
}

