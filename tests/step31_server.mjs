// Production build, loopback only. No upstream calls, no real credentials.
import next from "next";
import {createServer} from "node:http";
import {readFileSync} from "node:fs";
const examples=JSON.parse(readFileSync("tests/step31.json","utf8"));
Object.assign(process.env,{LLM_ENABLED:"true",LLM_PROVIDER:"gemini",GEMINI_API_KEY:"mock-only",GEMINI_MODEL:"synthetic-fixture"});
const app=next({dev:false,hostname:"127.0.0.1"});
await app.prepare();
const real=globalThis.fetch;
globalThis.fetch=async (resource,init)=>{
  const req=new Request(resource,init);
  if(new URL(req.url).hostname==="127.0.0.1")return real(resource,init);
  if(!req.url.includes("googleapis.com"))throw Error("Offline");
  const input=await req.json();
  const schema=input.response_format?.schema;
  let out;
  if(!schema){
    if(!input.input.some(x=>x.type==="audio"&&x.data.length>1000))throw Error("Missing recording");
    out=examples.en;
  }else if(schema.properties.applicant){
    const text=JSON.parse(input.input).text;
    if(!Object.values(examples).includes(text)) throw Error("Unexpected or incomplete transcript");
    const blank=s=>s.type==="object"?Object.fromEntries(Object.entries(s.properties).map(([k,v])=>[k,blank(v)])):s.type==="array"?[]:null;
    const data=blank(schema);
    data.applicant.fullName=text===examples.ta?"தாசரதன்":"Dhasarathan";
    data.applicant.houseNumber="12";
    data.categories=["roads","lights"];
    out=JSON.stringify(data);
  }else if(schema.properties.paragraphs){
    const {facts}=JSON.parse(input.input);
    out=JSON.stringify({paragraphs:[facts.complaint+" "+facts.duration]});
  }else out=JSON.stringify({isValid:true,requiresUserConfirmation:false,errors:[],warnings:[],missingFields:[],unsupportedClaims:[],suggestedCorrections:[]});
  return Response.json({id:"fixture",status:"completed",output_text:out,usage:{total_tokens:1}});
};
const server=createServer(app.getRequestHandler());
server.listen(0,"127.0.0.1",()=>console.log("PORT="+server.address().port));
process.stdin.on("end",()=>process.exit(0)).resume();
