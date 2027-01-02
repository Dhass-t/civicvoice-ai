"use client";

import {useState} from "react";

export async function validAttachment(file:File){
  if(!file.size || file.size>5_000_000 || /[\r\n\u202a-\u202e]/u.test(file.name) || file.name.length>120)return false;
  const bytes=new Uint8Array(await file.slice(0,8).arrayBuffer());
  if(file.type==="application/pdf" && /\.pdf$/i.test(file.name)){
    return new TextDecoder().decode(bytes).startsWith("%PDF-") &&
      (await file.slice(-1024).text()).includes("%%EOF");
  }
  const jpeg=file.type==="image/jpeg" && /\.jpe?g$/i.test(file.name) && bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
  const png=file.type==="image/png" && /\.png$/i.test(file.name) && [137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
  if(!png&&!jpeg)return false;
  const bitmap=await createImageBitmap(file);
  const valid=bitmap.width*bitmap.height<=25_000_000;
  bitmap.close();
  return valid;
}
export function AssistantFiles({files,update,ta,mentioned}:{files:File[];update:(files:File[])=>void;ta:boolean;mentioned:string}){
  const [error,setError]=useState(false);
  const [checking,setChecking]=useState(false);
  return <section>
    <p>{mentioned?(ta?"குறிப்பிட்ட ஆதாரத்தைச் சேர்க்க விரும்புகிறீர்களா?":"Would you like to attach the evidence you mentioned?"):(ta?"விருப்ப ஆதாரம்: படம் அல்லது ஒப்புகைச் சீட்டு":"Optional evidence you could add: a photograph or acknowledgement.")}</p>
    <p>{ta?"இந்தத் தாவலில் மட்டும். பட்டியலில் உள்ள கோப்புகளை மனுவுடன் தனியாக வழங்கவும்.":"Files stay in this tab. Only their names appear in the PDF. Supply the files separately with the petition."}</p>
    <label>{ta?"கோப்புகளைச் சேர்":"Add attachments"} (PDF, JPEG, PNG · 5 MB × 3)
    <input type="file" accept="image/jpeg,image/png,application/pdf" multiple disabled={checking}
      onChange={async e=>{
        const next=[...files,...Array.from(e.target.files||[])];
        e.target.value="";
        setChecking(true);
        try{
          const ok=next.length<=3 && (await Promise.all(next.map(validAttachment))).every(Boolean);
          setError(!ok);
          if(ok)update(next);
        }catch{setError(true);}finally{setChecking(false);}
      }}/></label>
    {error&&<p role="alert">{ta?"கோப்பின் வகை, அளவு மற்றும் எண்ணிக்கையைச் சரிபார்க்கவும்.":"File rejected. Check format, size and number of files."}</p>}
    {files.map((file,i)=><button type="button" disabled={checking} key={i} onClick={()=>update(files.filter((_,j)=>i!==j))}>{ta?"நீக்கு":"Remove"} · {file.name}</button>)}
  </section>;
}
