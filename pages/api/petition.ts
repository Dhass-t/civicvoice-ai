import type {NextApiRequest,NextApiResponse} from "next";
import {configured,generate} from "../../server/assistant";
export const config={api:{bodyParser:{sizeLimit:"48kb"}}};
let windowStart=0, calls=0;
export default async function petition(req:NextApiRequest,res:NextApiResponse){
  res.setHeader("Cache-Control","no-store");
  const env={CIVICVOICE_PROVIDER:process.env.CIVICVOICE_PROVIDER,GEMINI_API_KEY:process.env.GEMINI_API_KEY,
    GEMINI_MODEL:process.env.GEMINI_MODEL,OLLAMA_MODEL:process.env.OLLAMA_MODEL,LMSTUDIO_MODEL:process.env.LMSTUDIO_MODEL};
  if(!/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(req.headers.host||"") || !["127.0.0.1","::1","::ffff:127.0.0.1"].includes(req.socket.remoteAddress||"")) return res.status(403).end();
  if(req.method==="GET") return res.json({configured:configured(env)});
  if(req.method!=="POST" || req.headers.origin!=="http://"+req.headers.host || !req.headers["content-type"]?.startsWith("application/json")) return res.status(403).end();
  const {stage,input,transcript,consent}=req.body||{};
  if(!["extract","draft","review"].includes(stage)||typeof input!=="string"||typeof transcript!=="string"||input.length>24000||transcript.length>6000||consent!==true) return res.status(400).end();
  if(Date.now()-windowStart>=60000){windowStart=Date.now();calls=0;}
  if(++calls>12) return res.status(429).json({provider:"deterministic",reason:"rate-limited"});
  return res.json(await generate(stage,input,transcript,env));
}

