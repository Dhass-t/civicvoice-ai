"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {VoiceGuide} from "./capture";
import {issues,keys,labels,letter,missing,suggestions,groundedParagraphs,type Facts,type Key} from "../lib/petition-assistant";
import {petitionPdf} from "../lib/pdf-download";

import {AssistantFiles} from "./assistant-files";
import {change,complete,parseStatement,homeKeys,sameHome,type Origin,type Review} from "../lib/intake-review";
import {findPlaces,lookup,recipientFor} from "../lib/places";

const category:Record<string,string[]>={roads:["Road infrastructure","சாலை வசதி"],lights:["Streetlighting","தெருவிளக்கு"],water:["Water","குடிநீர்"],garbage:["Waste","குப்பை"],drainage:["Drainage","வடிகால்"]};
const tamilLabels:Record<Key,string>={houseNumber:"வீட்டு எண்",homeStreet:"வீட்டுத் தெரு",homeLandmark:"வீட்டின் அடையாளம்",homeTown:"வசிக்கும் ஊர்",homeTaluk:"வசிக்கும் வட்டம்",homeDistrict:"வசிக்கும் மாவட்டம்",homeState:"வசிக்கும் மாநிலம்",homePin:"வீட்டு அஞ்சல் எண்",email:"மின்னஞ்சல்",bodyType:"உள்ளாட்சி வகை",reference:"முந்தைய மனு எண்",name:"முழுப் பெயர்",address:"முழு அஞ்சல் முகவரி",phone:"தொடர்பு எண்",complaint:"புகார் விவரம்",street:"தெரு",landmark:"அடையாள இடம்",ward:"வார்டு",town:"ஊர்",localBody:"உள்ளாட்சி அமைப்பு",taluk:"வட்டம்",district:"மாவட்டம்",state:"மாநிலம்",pin:"அஞ்சல் எண்",duration:"கால அளவு",impact:"ஏற்பட்ட பாதிப்பு",actions:"கோரிக்கைகள்",previous:"முந்தைய மனு விவரம் அல்லது இல்லை",enclosures:"குறிப்பிட்ட ஆதாரங்கள்"};
function save(blob:Blob,name:string){
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export function PetitionAssistant(){
  const [voiceBusy,setVoiceBusy]=useState(false);
  const [ta,setTa]=useState(false),[raw,setRaw]=useState(""),[review,setReview]=useState<Review>(),[field,setField]=useState<Key>("complaint");
  const facts=review?.facts;
  const [configured,setConfigured]=useState("checking"),[consent,setConsent]=useState(false),[asset,setAsset]=useState(false);
  const [confirmed,setConfirmed]=useState(false),[approved,setApproved]=useState(false),[preview,setPreview]=useState("");
  const [stage,setStage]=useState(""),[status,setStatus]=useState(""),[tokens,setTokens]=useState(0);
  const [warnings,setWarnings]=useState<string[]>([]);
  const controls=useRef<HTMLElement>(null);
  const lock=useRef(false);
  const [files,setFiles]=useState<File[]>([]);
  const [hand,setHand]=useState(false);
  const [locationStatus,setLocationStatus]=useState("");
  const [durationChecked,setDurationChecked]=useState(false);
  const busy=!!stage;
  const t=(en:string,tm:string)=>ta?tm:en;
  const label=(k:Key)=>ta?tamilLabels[k]:labels[k];
  const ready=["gemini","lmstudio","ollama"].includes(configured);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/petition/",{signal:controller.signal}).then(r=>r.json()).then(v=>{
      if(!controller.signal.aborted)setConfigured(v.configured||"unavailable");
    }).catch(()=>{if(!controller.signal.aborted)setConfigured("unavailable");});
    return ()=>controller.abort();
  },[]);
  const recipient=facts&&recipientFor(facts,ta);
  const pending=facts?missing(facts):[];
  const durationQuestion=!!facts && /^45 (years?|ஆண்டுகள்)$/iu.test(facts.duration.trim())&&!durationChecked;
  const home=facts&&findPlaces(facts.homeTown,facts.homeDistrict,facts.homeState);
  const officeReady=!!recipient?.address && (!recipient.localOnly || hand);
  const canConfirm=asset && officeReady && !pending.length && !durationQuestion;
  const unclear=review?.uncertain[0];
  const question=durationQuestion?t("Did you mean 45 years or 4–5 years?","45 ஆண்டுகளா அல்லது 4–5 ஆண்டுகளா?"):
    pending.length?t("Please check or provide: ","சரிபார்க்கவும்: ")+label(pending[0]):
    unclear?t("Please verify ","சரிபார்க்கவும் ")+label(unclear)+" · "+facts?.[unclear]:
    !recipient?.address?t("Check the affected town, district and local authority.","ஊர், மாவட்டம் மற்றும் உள்ளாட்சி அமைப்பைச் சரிபார்க்கவும்."):
    !asset?t("Does this local body maintain the affected facilities?","இந்த வசதிகளை உள்ளாட்சி அமைப்பு பராமரிக்கிறதா?"):
    !officeReady?t("Will you deliver this in person?","நேரில் வழங்குகிறீர்களா?"):t("Check all the facts and recipient.","விவரங்களையும் பெறுநரையும் சரிபார்க்கவும்.");
  function invalidate(){
    setConfirmed(false);setApproved(false);setPreview("");setWarnings([]);
  }
  function apply(updates:Partial<Facts>,source:Origin="manual"){
    if(!review || lock.current)return;
    const next=change(review,updates,ta,source);
    if(keys.some(k=>next.facts[k]!==review.facts[k])){
      invalidate();
      if(next.facts.street!==facts?.street || next.facts.ward!==facts?.ward || next.facts.localBody!==facts?.localBody || next.facts.town!==facts?.town || next.facts.district!==facts?.district || next.facts.complaint!==facts?.complaint){
        setAsset(false);setHand(false);setLocationStatus("");
      }
      if(updates.duration!==undefined)setDurationChecked(false);
    }
    setReview(next);
    if(source==="voice")setField(missing(next.facts)[0]||next.uncertain[0]||"complaint");
  }
  function focus(k:Key){
    setField(k);
    const node=document.getElementById("fact-"+k);
    node?.closest("details")?.setAttribute("open","");
    node?.focus();
  }
  async function ask(kind:string,input:unknown){
    if(!consent||!ready)return;
    try{
      const r=await fetch("/api/petition/",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({stage:kind,input:JSON.stringify(input),transcript:"",consent:true}),signal:AbortSignal.timeout(32000)});
      if(!r.ok)throw Error("HTTP "+r.status);
      const answer=await r.json();
      if(!answer.result)throw Error(answer.reason||"unavailable");
      setTokens(n=>n+(answer.tokens||0));
      setStatus((answer.provider==="gemini"?"Cloud AI":"Local AI")+" · "+answer.model+" · "+kind);
      return answer.result;
    }catch(err){setStatus(t("Limited fallback mode","வரையறுக்கப்பட்ட முறை")+" · "+kind+" · "+(err instanceof Error?err.message:"unavailable"));}
  }
  async function analyse(text=raw){
    if(!text.trim()||lock.current)return;
    lock.current=true;
    setRaw(text);
    setStage(t("Understanding your complaint","புகாரைப் புரிந்துகொள்கிறோம்"));
    try{
      const proposed=await ask("extract",{text,language:ta?"Tamil":"English",fullTranscriptConsent:consent});
      const next=parseStatement(text,ta,proposed);
      if(review){
        for(const k of keys)if(review.trace[k] && (review.facts[k] || ["manual","voice"].includes(review.trace[k]!.source))){
          next.facts[k]=review.facts[k];next.trace[k]=review.trace[k];
        }
      }
      setStage(t("Address details extracted. Searching government records…","முகவரி பிரிக்கப்பட்டது. அரசு பதிவுகளில் தேடுகிறோம்…"));
      const {matches,remote}=await lookup(next.facts.town,next.facts.district,next.facts.state);
      const result=complete(next,ta,matches.length===1?matches[0]:undefined);
      setLocationStatus(matches.length>1?t("Multiple matches found. Check the district.","பல பொருத்தங்கள் உள்ளன. மாவட்டத்தைச் சரிபார்க்கவும்."):
        matches.length===1?(remote?t("Government directory checked","அரசுப் பட்டியல் சரிபார்க்கப்பட்டது"):t("Using saved directory","சேமித்த பட்டியல்")):"");
      setReview(result);
      requestAnimationFrame(()=>document.getElementById("intake-result")?.focus());
      setField(/^45 /.test(result.facts.duration)?"duration":missing(result.facts)[0]||result.uncertain[0]||"complaint");
      if(!review || keys.some(k=>result.facts[k]!==review.facts[k]))invalidate();
    }finally{lock.current=false;setStage("");}
  }
  function chooseDuration(n:string){
    if(!facts)return;
    const duration=n+t(" years"," ஆண்டுகள்");
    apply({duration,complaint:facts.complaint.replace(/45 (?:years?|ஆண்டுகள்)/iu,duration)});
    setDurationChecked(true);
  }
  function reason(k:Key){
    if(k!=="street" && !facts?.[k].trim())return t("Required","தேவை");
    if(k==="complaint")return t("Check wording and duration against the separate duration field","விவரங்களையும் கால அளவையும் சரிபார்க்கவும்");
    if(k==="street")return t("Give a named street, landmark or ward","தெருப் பெயர், அடையாளம் அல்லது வார்டு தேவை");
    if(k==="address")return t("Add the street and locality","தெரு மற்றும் ஊரைச் சேர்க்கவும்");
    if(k==="ward")return t("Use 1–3 digits or clear the field","1–3 இலக்கங்கள் அல்லது காலியாக விடவும்");
    if(k==="phone")return t("Check the phone number or leave blank","தொலைபேசி எண்ணைச் சரிபார்க்கவும் அல்லது காலியாக விடவும்");
    if(k==="pin"||k==="homePin")return t("Use six digits or leave blank","ஆறு இலக்கங்கள் அல்லது காலியாக விடவும்");
    return t("Check this value or clear it if optional","திருத்தவும் அல்லது விருப்பத் தகவலை நீக்கவும்");
  }
  function inputs(list:Key[]){
    if(!review||!facts)return;
    const sources={spoken:t("From transcript","உரையிலிருந்து"),model:t("AI extracted","AI கண்டறிந்தது"),manual:t("Edited","திருத்தப்பட்டது"),voice:t("Voice correction","குரல் திருத்தம்"),
      derived:t("Assembled for review","சரிபார்க்கவும்"),directory:t("Official directory","அரசுப் பட்டியல்"),confirmed:t("Confirmed","உறுதி செய்யப்பட்டது")};
    return <div className="fact-grid">{list.map(k=>{
      const source=review.trace[k];
      const invalid=pending.includes(k);
      return <div key={k} className={["complaint","actions","address"].includes(k)?"wide":""} data-source={source?.source} data-uncertain={invalid||review.uncertain.includes(k)}>
        <label htmlFor={"fact-"+k}>{label(k)}</label>
        <textarea id={"fact-"+k} value={facts[k]} aria-invalid={invalid} rows={["complaint","actions","address"].includes(k)?3:1}
          maxLength={k==="complaint"?16000:2400} onFocus={()=>setField(k)} onChange={e=>apply({[k]:e.target.value})}/>
        {source&&facts[k]&&<details><summary>{confirmed?sources.confirmed+" · ":""}{sources[source.source]}</summary>
          {source.source==="directory"?<a href={source.evidence}>{t("Source","ஆதாரம்")}</a>:source.evidence}</details>}
      </div>;
    })}</div>;
  }
  async function compose(){
    if(preview||!facts||!recipient||!canConfirm||!confirmed||lock.current)return;
    lock.current=true;setStage(t('Preparing your petition','மனு தயாரிப்பு'));setWarnings([]);setApproved(false);
    try{
      const to=[recipient.office,recipient.address].filter(Boolean).join("\n");
      const date=new Intl.DateTimeFormat(ta?"ta-IN":"en-IN",{dateStyle:"long"}).format(new Date());
      const shared={...facts,name:"",address:"",phone:"",pin:"",email:"",reference:"",previous:"",enclosures:""};
      for(const k of homeKeys)shared[k]="";
      const data={language:ta?"Tamil":"English",facts:shared,confirmed,asset,original:facts.complaint};
      const attachments=files.map(file=>file.name);
      const base=letter(facts,to,ta,date,undefined,attachments);
      const draft=await ask("draft",data);
      if(draft?.paragraphs){
        const candidate=letter(facts,to,ta,date,draft.paragraphs,attachments);
        setStage(t('Checking the draft','மனு சரிபார்ப்பு'));
        const review=await ask("review",{...data,paragraphs:draft.paragraphs});
        const grounded=groundedParagraphs(draft.paragraphs,facts,ta);
        if(review?.isValid&&grounded){
          setWarnings([...review.warnings,...review.suggestedCorrections]);setPreview(candidate);return;
        }
        setWarnings([...(review?.errors||[]),...(review?.unsupportedClaims||[]),...(review?.missingFields||[])]);
        setStatus(t("Limited fallback mode · AI draft did not pass review","வரையறுக்கப்பட்ட முறை · AI வரைவு ஏற்கப்படவில்லை"));
      }
      setPreview(base);
    }finally{lock.current=false;setStage('');}
  }
  async function download(){if(!approved||!preview)return;try{save(await petitionPdf(preview),"petition.pdf");}catch{setStatus("PDF unavailable. Use Print / Save as PDF.");}}
  const title=t("Petition assistant","மனு உதவியாளர்");
  return <main className="assistant-page" lang={ta?"ta":"en"}><section ref={controls} className="assistant-controls">
    <Link href="/">← CivicVoice AI</Link><h1>{title}</h1>
    <fieldset disabled={busy}><legend>{t("Petition language","மனு மொழி")}</legend>
    <fieldset disabled={voiceBusy}>
    <select aria-label="Language" disabled={!!preview} value={ta?"ta":"en"} onChange={e=>{setTa(e.target.value==="ta");invalidate();}}><option value="en">English</option><option value="ta">தமிழ்</option></select>
    {ready&&<label><input type="checkbox" checked={consent} onChange={e=>{setConsent(e.target.checked);setStatus("");}}/>
      {t("Send my entire final transcript, including spoken names and addresses, to "+configured+" to extract details, draft and review. Free-tier Google inputs may be used for product improvement.","பெயர், முகவரி உட்பட முழு உரையையும் விவரங்களைப் பிரிக்கவும் மனு தயாரிக்கவும் சரிபார்க்கவும் "+configured+" சேவைக்கு அனுப்ப ஒப்புக்கொள்கிறேன். இலவசச் சேவையில் Google தரவைப் பயன்படுத்தலாம்.")}</label>}
    <p role="status">{status||(ready?consent?t("AI selected · waiting for input","செயற்கை நுண்ணறிவு தேர்வு செய்யப்பட்டது"):t("Limited fallback mode · AI consent off","வரையறுக்கப்பட்ட முறை · ஒப்புதல் இல்லை"):
      configured==="checking"?t("Checking AI availability","சேவை சரிபார்ப்பு"):t("AI unavailable · local extraction","AI கிடைக்கவில்லை · உள்ளூர் செயலாக்கம்"))}{tokens>0&&" · "+tokens+" tokens"}</p>
    <label>{t("Original complaint","அசல் புகார்")}<textarea rows={4} maxLength={16000} value={raw} readOnly={!!facts} onChange={e=>setRaw(e.target.value)}/></label>
    {!facts&&<button disabled={!raw.trim()} onClick={()=>void analyse()}>{t("Review facts","விவரங்களைச் சரிபார்")}</button>}
    {review&&facts&&<>
      <p role="status" tabIndex={-1} id="intake-result">{locationStatus} · {t("Details ready for review","விவரங்களைச் சரிபார்க்கலாம்")}</p>
      {ready&&consent&&!confirmed&&<button onClick={()=>void analyse()}>{t("Retry extraction for blank fields","விடுபட்ட விவரங்களை மீண்டும் கண்டறி")}</button>}
      <strong>{issues(facts.complaint).map(c=>category[c]?.[Number(ta)]||c).join(" · ")}</strong>
      <div className="clarify" aria-live="polite"><strong>{question}</strong>
        {pending.length>0&&<button onClick={()=>focus(pending[0])}>{label(pending[0])}</button>}
        {suggestions(raw).filter(s=>!s.startsWith("45")).map(s=><p key={s}>{t("Please check","சரிபார்க்கவும்")} · {s}</p>)}
        {durationQuestion&&<><button onClick={()=>chooseDuration("45")}>45</button><button onClick={()=>chooseDuration("4–5")}>4–5</button></>}
        {review.uncertain.map(k=><button key={k} onClick={()=>focus(k)}>{t("Uncertain","சந்தேகம்")} · {label(k)}</button>)}
        <button onClick={()=>controls.current?.querySelector<HTMLButtonElement>(".speech-playback button")?.click()}>{t("Hear the question","கேள்வியைக் கேளுங்கள்")}</button>
        {(durationQuestion||pending.length>0||review.uncertain.length>0)&&<button onClick={()=>{setField(durationQuestion?"duration":pending[0]||unclear||field);controls.current?.querySelector<HTMLButtonElement>(".mic-button")?.focus();}}>{t("Answer by voice","குரலில் பதிலளி")}</button>}
      </div>
      <h2>{t("Applicant","மனுதாரர்")}</h2>
      {inputs(["name","address"])}
      {home?.length===1 && !facts.homePin&&<div>
        <a href={home[0].pinSource}>{t("Town PIN candidate","ஊரின் அஞ்சல் எண்")}</a> · {home[0].pin}
        <button onClick={()=>apply({homePin:home[0].pin},"confirmed")}>{t("Use for my address","என் முகவரிக்குப் பயன்படுத்து")}</button></div>}
      {inputs(homeKeys)}
      <details><summary>{t("Other address and contact details","பிற முகவரி மற்றும் தொடர்பு விவரங்கள்")}</summary>
        {inputs(["phone","email"])}</details>
      <h2>{t("Affected location","பாதிக்கப்பட்ட இடம்")}</h2>
      {facts.homeStreet&&<button onClick={()=>apply(sameHome(facts),"confirmed")}>{t("Use my home address as the affected location","பாதிக்கப்பட்ட இடம் என் வீட்டு முகவரியே")}</button>}
      {inputs(["street","landmark","town","district","localBody","bodyType","taluk","state","pin","ward"])}
      {recipient?.place&&<p>{t("Official local body","அரசு பதிவில் உள்ள அமைப்பு")} · {recipient.place.body[Number(ta)]}</p>}
      <h2>{t("Complaint","புகார்")}</h2>
      {inputs(["complaint","duration","impact","actions","previous","reference","enclosures"])}
      <AssistantFiles files={files} ta={ta} mentioned={facts.enclosures} update={v=>{setFiles(v);invalidate();}}/>
      <h2>{t("Recipient","பெறுநர்")}</h2>
      <div id="office" tabIndex={-1}>{recipient?<><strong>{t("Office found","அலுவலகம் கிடைத்தது")}</strong>
        <p style={{whiteSpace:"pre-line"}}>{recipient.office}{"\n"}{recipient.address}</p>
        <a href={recipient.source}>{t("Official record","அரசு ஆதாரம்")}</a> · {recipient.checkedAt}
        {recipient.place&&<p>{recipient.place.phone} · {recipient.place.email||t("Email unavailable","மின்னஞ்சல் இல்லை")} · <a href={recipient.place.pinSource}>{t("PIN source","அஞ்சல் எண் ஆதாரம்")}</a></p>}
        {recipient.localOnly?<label><input id="hand" type="checkbox" checked={hand} onChange={e=>{setHand(e.target.checked);invalidate();}}/>{t("Only the office, town and PIN are verified. I will deliver this in person. Do not mail it without a verified street address.","அலுவலகம், ஊர், அஞ்சல் எண் மட்டும் உறுதி செய்யப்பட்டன. நேரில் தருகிறேன். முழு முகவரி இன்றி தபாலில் அனுப்ப வேண்டாம்.")}</label>:
          recipient.address?t("Address verified","முகவரி சரிபார்க்கப்பட்டது"):t("Postal address unavailable","அஞ்சல் முகவரி கிடைக்கவில்லை")}
        </>:t("Verification unavailable. Check the town, district, state, local body and issue. Private or highway assets need a different office.","சரிபார்க்க முடியவில்லை. ஊர், மாவட்டம், மாநிலம், உள்ளாட்சி மற்றும் புகாரைச் சரிபார்க்கவும்.")}</div>
      <label><input id="asset" type="checkbox" checked={asset} onChange={e=>{setAsset(e.target.checked);invalidate();}}/>{t("I confirm that the affected assets belong to this local body.","பாதிக்கப்பட்ட வசதிகள் இந்த உள்ளாட்சி அமைப்பிற்குச் சொந்தமானவை.")}</label>
      <div id="reasons" role="status">
        {pending.map(k=><button key={k} onClick={()=>focus(k)}>{label(k)} · {reason(k)}</button>)}
        {durationQuestion&&<button onClick={()=>focus("duration")}>{t("Resolve the duration above","கால அளவைத் தேர்ந்தெடுக்கவும்")}</button>}
        {!asset&&<button onClick={()=>document.getElementById("asset")?.focus()}>{t("Confirm local ownership","உள்ளாட்சி பொறுப்பை உறுதி செய்யவும்")}</button>}
        {!officeReady&&<button onClick={()=>recipient?.localOnly?document.getElementById("hand")?.focus():focus("town")}>{recipient?.localOnly?t("Confirm in-person delivery","நேரில் தருவதை உறுதி செய்யவும்"):t("Verified recipient required","சரிபார்க்கப்பட்ட பெறுநர் தேவை")}</button>}
        {voiceBusy&&t("Finish recording or playback first.","பதிவு அல்லது ஒலியை நிறுத்தவும்.")}{stage}
      </div>
      <label htmlFor="facts-confirm"><input id="facts-confirm" type="checkbox" aria-describedby="reasons" disabled={!canConfirm} checked={confirmed} onChange={e=>{setConfirmed(e.target.checked);setPreview("");setApproved(false);}}/>{t("I checked every fact, correction, duration and recipient shown above.","மேலுள்ள விவரங்கள், கால அளவு மற்றும் பெறுநரைச் சரிபார்த்தேன்.")}</label>
      <button onClick={compose} disabled={!confirmed||!canConfirm}>{t("Prepare petition","மனுவைத் தயாரி")}</button>
      <button onClick={()=>save(new Blob(["DRAFT\n"+JSON.stringify({original:raw,facts},null,2)],{type:"text/plain"}),"petition-draft.txt")}>{t("Save incomplete draft","வரைவைச் சேமி")}</button>
    </>}
    </fieldset>
    <p role="status">{stage || (preview?t("Ready for review","சரிபார்க்கத் தயார்"):"")}</p>
    {warnings.map((s,i)=><p key={i}>{s}</p>)}
    {!facts && !ta && <p>Speaking Tamil? Select தமிழ் under Petition language before recording.</p>}
    {!facts && ta && <p>ஆங்கிலத்தில் பேச விரும்பினால் மனு மொழியில் English என்பதைத் தேர்ந்தெடுக்கவும்.</p>}
    {facts&&!preview&&<p role="status">{t("Recording answer for","பதில் அளிக்கும் விவரம்")} · {label(field)}</p>}
    <VoiceGuide language={ta?"ta-IN":"en-IN"} readings={(preview?[preview,...preview.split("\n\n")]:[facts?question:title]).map((text,i)=>({text,id:String(i),label:i?String(i):title}))}
      onBusy={setVoiceBusy} onRecorded={!facts?v=>void analyse(v):undefined} maxLength={facts&&field!=="complaint"?2400:16000} complaint={!facts ? raw : !preview && field==="complaint" ? facts.complaint : undefined}
      update={preview?undefined:facts?v=>{
        if(field==="duration" && durationQuestion && /4.*5|four.*five|நான்கு.*ஐந்து/iu.test(v) && !/^45/.test(v))chooseDuration("4–5");
        else apply({[field]:v},"voice");
      }:setRaw} onCommand={(command,text)=>{
        if(/^(start again|மீண்டும் தொடங்கு)$/iu.test(text)){location.reload();return title;}
        if(preview&&/^(read petition|மனுவை வாசி)$/iu.test(text)){window.setTimeout(()=>controls.current?.querySelector<HTMLButtonElement>(".speech-playback button")?.click(),250);return title;}
        if(facts&&/^(add another complaint|மற்றொரு புகார் சேர்)$/iu.test(text)){setPreview("");setConfirmed(false);setApproved(false);setField("complaint");return title;}
        if(preview&&/^(?:download|பதிவிறக்கு)$/iu.test(text)&&approved){void download();return title;}
        if(preview&&recipient?.address&&(command==="yes"||/^(confirm|உறுதி)$/iu.test(text))){setApproved(true);return title;}
        if(!facts&&raw&&(command==="next"||command==="yes")){void analyse();return title;}
        if(facts&&!preview&&canConfirm&&(command==="yes"||/^(confirm|உறுதி)$/iu.test(text))){
          if(confirmed)void compose();else document.getElementById("facts-confirm")?.focus();return question;
        }
        if(command==="back"){setPreview("");setApproved(false);return title;}
        if(facts&&/^(change address|change duration|முகவரியை மாற்று|கால அளவை மாற்று)$/iu.test(text)){setField(/address|முகவரி/i.test(text)?"address":"duration");setPreview("");setApproved(false);setConfirmed(false);return title;}
        return undefined;
      }}/>
    {preview&&<><button onClick={()=>controls.current?.querySelector<HTMLButtonElement>(".speech-playback button")?.click()}>{t("Read petition aloud","மனுவை வாசி")}</button><label><input type="checkbox" disabled={!recipient?.address} checked={approved} onChange={e=>setApproved(e.target.checked)}/>{t("I reviewed the complete petition and approve this copy.","முழு மனுவையும் சரிபார்த்து ஒப்புக்கொள்கிறேன்.")}</label>
      <button disabled={!approved} onClick={download}>{t("Download PDF","PDF பதிவிறக்கு")}</button>
      <button disabled={!approved} onClick={()=>window.print()}>{t("Print / Save searchable PDF","அச்சிடு / தேடக்கூடிய PDF சேமி")}</button></>}
    {preview&&<button onClick={()=>{setPreview("");setApproved(false);}}>{t("Back to corrections","விவரங்களைத் திருத்து")}</button>}
    {facts&&<button disabled={voiceBusy} onClick={()=>location.reload()}>{t("Start again","மீண்டும் தொடங்கு")}</button>}
    </fieldset></section>
    {preview&&<article data-final={approved} className="assistant-letter">{preview.split("\n\n").map((p,i)=><p key={i}>{/^(Subject|பொருள்)/.test(p)?<strong>{p}</strong>:p}</p>)}</article>}
    </main>;
}

