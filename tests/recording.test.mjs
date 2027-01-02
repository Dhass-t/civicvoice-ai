import test from "node:test";
import assert from "node:assert/strict";
import {startCapture,uploadLimit} from "../src/lib/recorder.ts";
import {audioType,maxBytes} from "../server/transcription.ts";

test("audio upload checks the envelope, type, codec and length",()=>{
  const header=Buffer.alloc(100);
  header.writeUInt32BE(0x1a45dfa3);
  header.write("webm",12);
  assert.equal(audioType(header,"audio/webm"),undefined);
  header.write("A_OPUS",22);
  assert.equal(audioType(header,"audio/webm"),"audio/webm");
  assert.equal(audioType(header,"audio/ogg"),undefined);
  assert.equal(audioType(header.subarray(0,12),"audio/webm"),undefined);
  assert.equal(maxBytes,uploadLimit);
  assert.equal(audioType(Buffer.concat([header,Buffer.alloc(maxBytes)]),"audio/webm"),undefined);
});

test("cancel during pending permission releases ownership and closes the late stream",async()=>{
  let resolve,stops=0;
  const original=Object.getOwnPropertyDescriptor(navigator,"mediaDevices");
  Object.defineProperty(navigator,"mediaDevices",{configurable:true,value:{
    getUserMedia:()=>new Promise(done=>{resolve=done;})
  }});
  try {
    const hooks={fail:assert.fail,done:assert.fail};
    const session=startCapture("en-IN",false,hooks);
    assert.throws(()=>startCapture("en-IN",false,hooks),/already active/);
    session.cancel();
    resolve({getTracks:()=>[{stop:()=>stops++}]});
    await new Promise(done=>setImmediate(done));
    assert.equal(stops,1);
    startCapture("ta-IN",false,hooks).cancel();
  } finally {
    if(original) Object.defineProperty(navigator,"mediaDevices",original);
    else delete navigator.mediaDevices;
  }
});

test("device disconnect collects final encoder bytes before releasing microphone",async()=>{
  const original=Object.getOwnPropertyDescriptor(navigator,"mediaDevices");
  const native=globalThis.MediaRecorder;
  let mic,stops=0,encoder,clip;
  mic={readyState:"live",stop(){stops++;}};
  Object.defineProperty(navigator,"mediaDevices",{configurable:true,value:{
    getUserMedia:async()=>({getAudioTracks:()=>[mic],getTracks:()=>[mic]})
  }});
  globalThis.MediaRecorder=class {
    static isTypeSupported(){return true;}
    constructor(){encoder=this;}
    start(){this.state="recording";}
    stop(){
      this.state="inactive";
      queueMicrotask(()=>{
        this.ondataavailable({data:new Blob(["last"])});
        this.onstop();
      });
    }
  };
  const session=startCapture("ta-IN",false,{
    tick(){},phase(){},muted(){},fail:assert.fail,
    done:(blob,interrupted)=>{clip={blob,interrupted};}
  });
  try {
    await new Promise(done=>setImmediate(done));
    encoder.ondataavailable({data:new Blob(["first"])});
    mic.onended();
    assert.equal(clip,undefined);
    await new Promise(done=>setImmediate(done));
    assert.ok(clip.interrupted);
    assert.equal(await clip.blob.text(),"firstlast");
    assert.equal(stops,1);
  } finally {
    session.cancel();
    if(native) globalThis.MediaRecorder=native;
    else delete globalThis.MediaRecorder;
    if(original) Object.defineProperty(navigator,"mediaDevices",original);
    else delete navigator.mediaDevices;
  }
});
