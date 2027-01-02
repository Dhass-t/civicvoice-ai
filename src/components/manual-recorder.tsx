"use client";

import {useEffect,useRef,useState} from "react";
import type {Language} from "../lib/draft";
import {messages} from "../lib/messages";
import {startCapture,uploadLimit,type Phase} from "../lib/recorder";

const endpoint="/api/petition/transcribe/";

export function ManualRecorder({language,disabled,recognition,existing,maxLength,onBusy,update}:{
  language:Language; disabled:boolean; recognition:boolean; existing?:string; maxLength:number;
  onBusy:(busy:boolean)=>void; update:(text:string)=>void;
}){
  const t=messages[language];
  const l=(en:string,ta:string)=>language==="ta-IN"?ta:en;
  const session=useRef<ReturnType<typeof startCapture>|null>(null);
  const request=useRef<AbortController|null>(null);
  const url=useRef("");
  const [phase,setPhase]=useState<Phase>();
  const [audio,setAudio]=useState<Blob>();
  const [draft,setDraft]=useState("");
  const [live,setLive]=useState(false);
  const [connected,setConnected]=useState(false);
  const [muted,setMuted]=useState(false);
  const [interrupted,setInterrupted]=useState(false);
  const [failure,setFailure]=useState("");
  const [upload,setUpload]=useState(false);
  const [consent,setConsent]=useState(false);
  const [cloud,setCloud]=useState<boolean>();
  const [checkCount,recheck]=useState(0);
  const [stats,setStats]=useState({seconds:0,bytes:0,level:0});
  const [source,setSource]=useState("");
  const busy=!!phase;
  const review=phase==="review";
  const final=[existing?.trimEnd(),draft.trim()].filter(Boolean).join(" ");
  const discard=l("Discard this recording and its draft transcript?","இந்த ஒலிப்பதிவையும் வரைவு உரையையும் நீக்க வேண்டுமா?");
  useEffect(()=>()=>{
    session.current?.cancel();
    request.current?.abort();
    if(url.current) URL.revokeObjectURL(url.current);
  },[]);
  useEffect(()=>{
    if(!busy) return;
    function warn(e:BeforeUnloadEvent){ e.preventDefault(); e.returnValue=true; }
    function guard(e:MouseEvent){
      if(e.target instanceof Element && e.target.closest("a:not([download]),header button,button.back") && !window.confirm(discard)){
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload",warn);
    document.addEventListener("click",guard,true);
    return ()=>{
      window.removeEventListener("beforeunload",warn);
      document.removeEventListener("click",guard,true);
    };
  },[busy,discard]);
  useEffect(()=>{
    if(!review) return;
    const controller=new AbortController();
    function check(){
      fetch(endpoint,{signal:controller.signal,cache:"no-store"}).then(r=>r.json()).then(v=>{
        if(!controller.signal.aborted) setCloud(v.available===true);
      }).catch(()=>{if(!controller.signal.aborted) setCloud(false);});
    }
    check();
    window.addEventListener("online",check);
    return ()=>{controller.abort();window.removeEventListener("online",check);};
  },[review,checkCount]);

  function clear(){
    session.current?.cancel();
    session.current=null;
    request.current?.abort();
    request.current=null;
    if(url.current) URL.revokeObjectURL(url.current);
    url.current="";
    setSource("");setAudio(undefined);setPhase(undefined);setDraft("");
    setFailure("");setConsent(false);setUpload(false);setCloud(undefined);
    onBusy(false);
  }
  function begin(){
    if(session.current || disabled) return;
    setFailure("");setConnected(false);setMuted(false);setInterrupted(false);
    setStats({seconds:0,bytes:0,level:0});
    setPhase("waiting");onBusy(true);
    try {
      session.current=startCapture(language,live,{
        phase:setPhase,live:setConnected,muted:setMuted,words:setDraft,
        tick:(seconds,bytes,level)=>setStats({seconds,bytes,level}),
        done(blob,fault){
          session.current=null;
          url.current=URL.createObjectURL(blob);
          setSource(url.current);setAudio(blob);setInterrupted(fault);setPhase("review");
        },
        fail(denied){
          session.current=null;
          setFailure(denied?t.denied:l("No audio was saved. Check the microphone or type your answer.","ஒலி சேமிக்கப்படவில்லை. ஒலிவாங்கியைச் சரிபார்க்கவும் அல்லது தட்டச்சு செய்யவும்."));
          setPhase("review");
        }
      });
    } catch {clear();setFailure(t.failed);}
  }
  async function send(){
    if(!audio || !consent || upload || audio.size>uploadLimit) return;
    const controller=request.current=new AbortController();
    setUpload(true);setFailure("");
    const timeout=setTimeout(()=>controller.abort(),35000);
    try {
      const response=await fetch(endpoint,{method:"POST",body:audio,signal:controller.signal,
        headers:{"X-Audio-Consent":"yes","X-Language":language}});
      if(!response.ok) throw Error();
      const {text}=await response.json();
      if(typeof text!=="string" || !text.trim()) throw Error();
      if(!controller.signal.aborted) setDraft(text);
    } catch {
      if(request.current===controller) setFailure(l("Transcription failed. Audio is still here. Retry in a moment or type below.","உரை மாற்றம் தோல்வியடைந்தது. ஒலி உள்ளது. மீண்டும் முயலவும் அல்லது தட்டச்சு செய்யவும்."));
    } finally {
      clearTimeout(timeout);
      if(request.current===controller) {request.current=null;setUpload(false);}
    }
  }
  const time=[Math.floor(stats.seconds/60),stats.seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
  const statuses={waiting:t.waiting,recording:t.recording,paused:l("Paused","இடைநிறுத்தப்பட்டது"),stopping:t.processing,review:l("Review your recording","பதிவைச் சரிபார்க்கவும்")};
  return <div className="manual-recorder">
    <p id="recorder-notice">{l("Keep this page open and the screen unlocked. Audio stays in this tab until you confirm or discard it. Recording stops at about 16 MB. Cloud transcription supports up to 4 MB.",
      "திரையைப் பூட்டாமல் பக்கத்தைத் திறந்து வைக்கவும். உறுதி செய்யும் வரை அல்லது நீக்கும் வரை ஒலி இப்பக்கத்தில் இருக்கும். பதிவு சுமார் 16 MB வரை. இணைய உரை மாற்றம் 4 MB வரை.")}</p>
    {!busy && <p>{l("For automatic text, turn on live transcription if available. Otherwise you can type or use cloud transcription after recording if configured.","நேரடி உரை வசதி இருந்தால் அதை இயக்கலாம். இல்லையெனில் பதிவுக்குப் பின் தட்டச்சு செய்யலாம் அல்லது இணைய உரை மாற்றம் இருந்தால் பயன்படுத்தலாம்.")}</p>}
    {!busy && recognition && <label><input type="checkbox" checked={live} disabled={disabled} onChange={e=>setLive(e.target.checked)}/>
      {l("Live transcript (your browser may send audio to its speech service)","நேரடி உரை (உலாவி ஒலியைப் பேச்சுச் சேவைக்கு அனுப்பலாம்)")}</label>}
    <p role="status">{phase && statuses[phase]} {upload && l("Converting speech to text…","பேச்சை உரையாக மாற்றுகிறோம்…")}</p>
    {busy && <div><span role="timer">{time}</span> · {(stats.bytes/1e6).toFixed(2)} MB{" "}
      {!review && <meter aria-label={l("Microphone activity","ஒலிவாங்கி அளவு")} min="0" max="1" value={stats.level}/>}</div>}
    {stats.bytes>=3_500_000 && busy && <p>{stats.bytes>=14_000_000?l("Near the recording limit. Stop soon.","பதிவு வரம்பு நெருங்குகிறது. விரைவில் நிறுத்தவும்."):l("Cloud limit 4 MB. Longer recordings can still be played and saved.","இணைய வரம்பு 4 MB. நீண்ட பதிவுகளைக் கேட்கவும் சேமிக்கவும் முடியும்.")}</p>}
    {phase==="recording" && muted && <p role="alert">{l("Microphone interrupted. Check your device.","ஒலிவாங்கி தடைப்பட்டது. சாதனத்தைச் சரிபார்க்கவும்.")}</p>}
    {phase==="recording" && !connected && <p>{l("Audio recording continues without live text.","நேரடி உரை இல்லாமல் ஒலிப்பதிவு தொடர்கிறது.")}</p>}
    {!review && draft && <p>{draft}</p>}
    <div className="mic-actions">
      {!busy && <button type="button" className="mic-button" aria-describedby="recorder-notice" disabled={disabled} onClick={begin}>{t.mic}</button>}
      {phase==="recording" && <button type="button" className="button secondary" onClick={()=>session.current?.pause()}>{l("Pause","இடைநிறுத்து")}</button>}
      {phase==="paused" && <button type="button" className="button secondary" onClick={()=>session.current?.resume()}>{l("Resume","தொடர்ந்து பதிவு செய்")}</button>}
      {(phase==="recording" || phase==="paused") && <button type="button" className="mic-button" data-recording={phase==="recording"} onClick={()=>session.current?.stop()}>{t.stop}</button>}
    </div>
    {interrupted && review && <p role="alert">{l("Capture ended early. Check the partial audio before continuing.","பதிவு முன்கூட்டியே முடிந்தது. மீதமுள்ள ஒலியைச் சரிபார்க்கவும்.")}</p>}
    {review && live && audio && <p>{l("Live captions may miss words. Listen to the whole recording or transcribe the saved audio before confirming.","நேரடி உரையில் சொற்கள் விடுபடலாம். முழுப் பதிவைக் கேளுங்கள் அல்லது பதிவை உரையாக மாற்றவும்.")}</p>}
    {failure && <p role="alert">{failure}</p>}
    {review && <>
      {audio && <>
        <audio controls preload="metadata" src={source} style={{width:"100%"}} aria-label={l("Original recording","அசல் ஒலிப்பதிவு")}/>
        <a download={"recording."+(audio.type.includes("mp4")?"m4a":audio.type.includes("ogg")?"ogg":"webm")} href={source}>{l("Save a private copy on this device","சாதனத்தில் தனிப்பட்ட நகலைச் சேமி")}</a>
        {cloud && audio.size<=uploadLimit ? <>
          <label><input type="checkbox" disabled={upload} checked={consent} onChange={e=>setConsent(e.target.checked)}/>
          {l("I agree to send this entire recording to Google Gemini for transcription. Free-tier inputs may be used to improve Google products. A successful transcript replaces the draft below.","உரையாக மாற்ற முழுப் பதிவையும் Google Gemini க்கு அனுப்ப ஒப்புக்கொள்கிறேன். இலவசச் சேவைத் தரவு Google தயாரிப்புகளை மேம்படுத்தப் பயன்படலாம். புதிய உரை கீழுள்ள வரைவை மாற்றும்.")}</label>
          <button type="button" disabled={!consent || upload} onClick={send}>{failure?l("Retry transcription","மீண்டும் முயலவும்"):l("Transcribe audio","உரையாக மாற்று")}</button>
        </>:cloud!==undefined && <p>{l("Cloud transcription unavailable for this recording. Edit or type below.","இந்தப் பதிவிற்கு இணைய உரை மாற்றம் இல்லை. கீழே தட்டச்சு செய்யவும்.")}</p>}
        {cloud===false && audio.size<=uploadLimit && <button type="button" onClick={()=>{setCloud(undefined);recheck(n=>n+1);}}>{l("Check transcription availability again","உரை மாற்ற வசதியை மீண்டும் சரிபார்")}</button>}
      </>}
      <label>{l("Check or type this recording’s transcript","பதிவின் உரையைச் சரிபார்க்கவும் அல்லது தட்டச்சு செய்யவும்")}
        <textarea rows={4} value={draft} disabled={upload} onChange={e=>setDraft(e.target.value)} style={{width:"100%"}}/></label>
      {final.length>maxLength && <p role="alert">{l("Shorten the combined transcript to","மொத்த உரையைச் சுருக்கவும்")} {maxLength}</p>}
      <p>{existing?.trim()?l("This adds to your existing text.","இது முந்தைய உரையுடன் சேரும்."):l("Check the words before continuing.","தொடரும் முன் உரையைச் சரிபார்க்கவும்.")} {l("Confirming keeps the text and clears the audio.","உறுதி செய்தால் உரை இருக்கும், ஒலி நீக்கப்படும்.")}</p>
      <button type="button" disabled={upload || !draft.trim() || final.length>maxLength} onClick={()=>{update(final);clear();}}>{l("Confirm and continue","உறுதி செய்து தொடரவும்")}</button>
      <button type="button" disabled={upload} onClick={()=>{if((!audio && !draft) || window.confirm(discard)){clear();begin();}}}>{t.retry}</button>
    </>}
    {busy && <button type="button" className="button secondary" onClick={()=>{if(phase==="waiting" || (!audio && review && !draft) || window.confirm(discard))clear();}}>{t.cancel}</button>}
  </div>;
}
