import {claimAudio, type Recognition, type RecognitionBrowser} from "./speech.ts";
import type {Language} from "./draft";

export const uploadLimit = 4_000_000;
export const memoryLimit = 16_000_000;
export type Phase = "waiting"|"recording"|"paused"|"stopping"|"review";
type Hooks = {
  phase: (value:Phase)=>void;
  tick: (seconds:number, bytes:number, level:number)=>void;
  words: (text:string)=>void;
  live: (available:boolean)=>void;
  muted: (value:boolean)=>void;
  done: (blob:Blob, interrupted:boolean)=>void;
  fail: (denied:boolean)=>void;
};

export function canRecord() {
  return window.isSecureContext && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
}

// Recognition is optional. Each instance owns only a cloned track, never the recorder.
function captions(track:MediaStreamTrack, language:Language, h:Hooks) {
  const browser = window as Window & RecognitionBrowser;
  const Engine = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  let instance:Recognition|undefined, clone:MediaStreamTrack|undefined;
  let retry:ReturnType<typeof setTimeout>|undefined;
  let saved="", pending="", failures=0;
  const text=()=>[saved,pending].filter(Boolean).join(" ");
  function detach() {
    clearTimeout(retry);
    const old=instance;
    instance=undefined;
    if(old) {
      old.onstart=old.onend=old.onresult=old.onerror=null;
      try { old.abort(); } catch { /* already ended */ }
    }
    clone?.stop();
    clone=undefined;
    saved=text();
    pending="";
  }
  function recover(fatal=false) {
    detach();
    h.live(false);
    if(!fatal && ++failures<=4) retry=setTimeout(start,400*failures);
  }
  function start() {
    if(!Engine || instance) return;
    try {
      const r=instance=new Engine();
      clone=track.clone();
      r.lang=language;
      r.continuous=true;
      r.interimResults=true;
      r.onstart=()=>{if(instance===r) h.live(true);};
      r.onresult=({results})=>{
        if(instance!==r) return;
        // The list is cumulative within an instance. Never append a whole revision.
        const next=Array.from(results,p=>p[0]?.transcript.trim()).filter(Boolean).join(" ");
        if(next) {
          pending=next;
          failures=0;
          h.words(text());
        }
      };
      r.onerror=({error})=>{
        if(instance===r) recover(["not-allowed","service-not-allowed","language-not-supported","audio-capture"].includes(error));
      };
      r.onend=()=>{if(instance===r) recover();};
      r.start(clone);
    } catch { recover(); }
  }
  return {start,detach};
}

export function startCapture(language:Language, live:boolean, h:Hooks) {
  const release=claimAudio();
  let stream:MediaStream|undefined, recorder:MediaRecorder|undefined;
  let context:AudioContext|undefined, analyser:AnalyserNode|undefined;
  let speech:ReturnType<typeof captions>|undefined;
  let interval:ReturnType<typeof setInterval>|undefined, watchdog:ReturnType<typeof setTimeout>|undefined;
  let closed=false, stopping=false, interrupted=false;
  let elapsed=0, since:number|null=null, bytes=0;
  const chunks:Blob[]=[];
  const samples=new Uint8Array(512);
  function freeze(){
    if(since!==null) elapsed+=performance.now()-since;
    since=null;
  }
  function tick(){
    let level=0;
    if(analyser && since!==null){
      analyser.getByteTimeDomainData(samples);
      for(const sample of samples) level=Math.max(level,Math.abs(sample-128)/128);
    }
    h.tick(Math.floor((elapsed+(since===null?0:performance.now()-since))/1000),bytes,level);
  }
  function dispose(){
    if(closed) return;
    closed=true;
    clearInterval(interval);
    clearTimeout(watchdog);
    speech?.detach();
    if(recorder){
      recorder.ondataavailable=recorder.onstop=recorder.onerror=null;
      try { if(recorder.state!=="inactive") recorder.stop(); } catch { /* track cleanup below */ }
    }
    stream?.getTracks().forEach(t=>{ t.onended=t.onmute=t.onunmute=null; t.stop(); });
    void context?.close().catch(()=>{});
    release();
  }
  function finish(){
    if(closed) return;
    freeze();
    tick();
    const audio=new Blob(chunks,{type:recorder?.mimeType || chunks[0]?.type});
    dispose();
    if(audio.size) h.done(audio,interrupted || !stopping);
    else h.fail(false);
  }
  function stop(fault=false){
    if(closed || stopping || !recorder) return;
    interrupted ||= fault;
    stopping=true;
    freeze();
    speech?.detach();
    h.phase("stopping");
    // Wait for the encoder's final dataavailable before building the Blob.
    watchdog=setTimeout(()=>{interrupted=true;finish();},5000);
    try { if(recorder.state!=="inactive") recorder.stop(); } catch { interrupted=true; }
  }
  async function open(){
    try {
      const input=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
      if(closed){input.getTracks().forEach(t=>t.stop());return;}
      stream=input;
      const [track]=input.getAudioTracks();
      if(!track || track.readyState==="ended") throw Error("No audio");
      const mimeType=["audio/webm;codecs=opus","audio/ogg;codecs=opus","audio/mp4"].find(t=>MediaRecorder.isTypeSupported(t));
      try { recorder=new MediaRecorder(input,{mimeType,audioBitsPerSecond:32000}); }
      catch { recorder=new MediaRecorder(input); }
      recorder.ondataavailable=({data})=>{
        if(closed || !data.size) return;
        chunks.push(data);
        bytes+=data.size;
        if(bytes>=memoryLimit) stop(true);
      };
      recorder.onstop=finish;
      recorder.onerror=()=>stop(true);
      track.onended=()=>stop(true);
      track.onmute=()=>h.muted(true);
      track.onunmute=()=>h.muted(false);
      recorder.start(1000);
      since=performance.now();
      h.phase("recording");
      interval=setInterval(tick,150);
      try {
        context=new AudioContext();
        analyser=context.createAnalyser();
        analyser.fftSize=samples.length;
        context.createMediaStreamSource(input).connect(analyser);
        void context.resume().catch(()=>{});
      } catch { /* Meter availability never controls capture. */ }
      if(live) {
        speech=captions(track,language,h);
        speech.start();
      }
    } catch(error) {
      if(closed) return;
      dispose();
      h.fail(error instanceof DOMException && ["NotAllowedError","SecurityError"].includes(error.name));
    }
  }
  void open();
  return {
    pause(){
      if(stopping || recorder?.state!=="recording") return;
      try {
        recorder.pause();
        freeze();
        speech?.detach();
        stream?.getAudioTracks().forEach(t=>{t.enabled=false;});
        h.phase("paused");
      } catch { stop(true); }
    },
    resume(){
      if(stopping || recorder?.state!=="paused") return;
      try {
        stream?.getAudioTracks().forEach(t=>{t.enabled=true;});
        recorder.resume();
        since=performance.now();
        h.phase("recording");
        speech?.start();
      } catch { stop(true); }
    },
    stop:()=>stop(), cancel:dispose
  };
}
