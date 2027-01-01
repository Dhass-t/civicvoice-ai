import type {NextApiRequest,NextApiResponse} from "next";
import {configured,generate} from "../../server/assistant";
import {allowCloud,prepare} from "../../server/cloud";
export const config={api:{bodyParser:{sizeLimit:"32kb"}},maxDuration:30};
const calls=new Map<string,{start:number,count:number}>();
export default async function petition(req:NextApiRequest,res:NextApiResponse){
  res.setHeader("Cache-Control","no-store");
  const env={VERCEL:process.env.VERCEL,LLM_PROVIDER:process.env.LLM_PROVIDER,LLM_ENABLED:process.env.LLM_ENABLED,
    CIVICVOICE_PROVIDER:process.env.CIVICVOICE_PROVIDER,GEMINI_API_KEY:process.env.GEMINI_API_KEY,
    GEMINI_MODEL:process.env.GEMINI_MODEL,OLLAMA_MODEL:process.env.OLLAMA_MODEL,LMSTUDIO_MODEL:process.env.LMSTUDIO_MODEL};
  const host=req.headers.host;
  const origin=req.headers.origin;
  const local=/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host||"") && !env.VERCEL;
  const allowed=host && (origin==="https://"+host || (local && origin==="http://"+host));
  const provider=configured(env);
  const shared=Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
  const ready=provider!=="deterministic" && (local || (shared && provider==="gemini"));
  if(req.method==="GET") return res.json({configured:ready?provider:"deterministic",available:ready,liveVerified:false});
  if(req.method!=="POST" || !allowed || req.headers["sec-fetch-site"]==="cross-site" || !req.headers["content-type"]?.startsWith("application/json")) return res.status(403).end();
  const {stage,input,transcript,consent}=req.body||{};
  if(!["extract","draft","review","authority"].includes(stage)||typeof input!=="string"||typeof transcript!=="string"||input.length>24000||transcript.length>6000||consent!==true) return res.status(400).end();
  if(!ready && stage!=="authority")return res.json({provider:"deterministic",reason:"unconfigured"});
  let data;
  try{data=prepare(stage,input);}catch{return res.status(400).json({reason:"invalid-input"});}
  if(stage==="authority")return res.json(data);
  const identity=(req.headers["x-forwarded-for"] as string||req.socket.remoteAddress||"unknown").split(",")[0].trim();
  if(!local){
    if(!await allowCloud(identity).catch(()=>false))return res.status(429).json({provider:"deterministic",reason:"rate-limited"});
  }else{
  const current=calls.get(identity);
  const now=Date.now();
  const window=current && now-current.start<60000?current:{start:now,count:0};
  window.count++;
  calls.set(identity,window);
  if(calls.size>2000)for(const [key,value] of calls)if(now-value.start>=60000)calls.delete(key);
  if(window.count>6) return res.status(429).json({provider:"deterministic",reason:"rate-limited"});
  }
  return res.json(await generate(stage,JSON.stringify(data),data.text||"",env));
}

