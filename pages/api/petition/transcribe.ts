import type {NextApiRequest,NextApiResponse} from "next";
import {configured} from "../../../server/assistant";
import {allowCloud} from "../../../server/cloud";
import {audioType,maxBytes,transcribe} from "../../../server/transcription";

export const config={api:{bodyParser:false},maxDuration:30};
const calls=new Map<string,number>();

export default async function handler(req:NextApiRequest,res:NextApiResponse){
  res.setHeader("Cache-Control","private, no-store");
  const {host,origin}=req.headers;
  const local=!process.env.VERCEL && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host||"");
  const key=process.env.GEMINI_API_KEY;
  const ready=!!key && configured({GEMINI_API_KEY:key,LLM_PROVIDER:process.env.LLM_PROVIDER,
    LLM_ENABLED:process.env.LLM_ENABLED,VERCEL:process.env.VERCEL})==="gemini";
  if(req.method==="GET") return res.json({available:ready});
  const language=req.headers["x-language"];
  if(!ready || !key) return res.status(503).end();
  if(req.method!=="POST" || !host || (origin!=="https://"+host && !(local && origin==="http://"+host)) ||
      req.headers["sec-fetch-site"]==="cross-site" || req.headers["x-audio-consent"]!=="yes") return res.status(403).end();
  const mime=req.headers["content-type"]?.split(";")[0]||"";
  if(!["audio/webm","audio/ogg","audio/mp4"].includes(mime) || (language!=="en-IN" && language!=="ta-IN")) return res.status(400).end();
  if(Number(req.headers["content-length"])>maxBytes) return res.status(413).end();
  const ip=String(req.headers["x-forwarded-for"]||req.socket.remoteAddress||"unknown").split(",")[0].trim();
  if(!local && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN){
    if(!await allowCloud(ip).catch(()=>false)) return res.status(429).end();
  } else {
    const now=Date.now();
    for(const [id,expiry] of calls) if(expiry<=now) calls.delete(id);
    if(calls.size>=2000 || calls.has(ip)) return res.status(429).end();
    calls.set(ip,now+10000);
  }
  try {
    const parts:Buffer[]=[];
    let size=0;
    for await(const part of req){
      size+=part.length;
      if(size>maxBytes) return res.status(413).end();
      parts.push(part);
    }
    const audio=Buffer.concat(parts);
    const type=audioType(audio,mime);
    if(!type) return res.status(415).end();
    const text=await transcribe(audio,type,language,key,process.env.GEMINI_MODEL||"gemini-3.5-flash-lite");
    return res.json({text});
  } catch { return res.status(502).end(); }
}
