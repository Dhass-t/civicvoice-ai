import test from "node:test";
import assert from "node:assert/strict";
import {GoogleGenAI} from "@google/genai";
import {configured,generate} from "../server/assistant.ts";
import {prepare,allowCloud} from "../server/cloud.ts";

const env={VERCEL:"1",LLM_ENABLED:"true",LLM_PROVIDER:"gemini",GEMINI_API_KEY:"fictional"};
test("cloud configuration excludes local providers",()=>{
  assert.equal(configured(env),"gemini");
  for(const change of [{LLM_ENABLED:"false"},{GEMINI_API_KEY:""},{LLM_PROVIDER:"ollama",CIVICVOICE_PROVIDER:"ollama"}])
    assert.equal(configured({...env,...change}),"deterministic");
});
test("cloud extraction removes labelled identity and ignores injected fields",()=>{
  const data=prepare("extract",JSON.stringify({text:"My name is Sample Resident; no roads; 9876543210",secret:"ignore"}));
  assert.doesNotMatch(JSON.stringify(data),/Sample Resident|9876543210|ignore/);
  assert.throws(()=>prepare("draft",'{"confirmed":false}'));
});
test("SDK quota errors select fallback without repeating the call",async t=>{
  const interactions=new GoogleGenAI({apiKey:"fictional"}).interactions;
  const mock=t.mock.method(Object.getPrototypeOf(interactions),"create",async()=>{throw Object.assign(Error(),{status:429});});
  assert.equal((await generate("extract","{}","",env)).reason,"rate-limited");
  assert.equal(mock.mock.callCount(),1);
});
test("shared serverless guard excludes the raw IP and blocks the seventh request",async()=>{
  const previous={...process.env};
  try{
    process.env.UPSTASH_REDIS_REST_URL="https://example.invalid";
    process.env.UPSTASH_REDIS_REST_TOKEN="fixture";
    for(const count of [1,6,7]){
      const allowed=await allowCloud("192.0.2.1",async(url,request)=>{
        assert.doesNotMatch(request.body,/192\.0\.2\.1/);
        return Response.json([{result:count},{result:1}]);
      });
      assert.equal(allowed,count<=6);
    }
  }finally{
    for(const key of ["UPSTASH_REDIS_REST_URL","UPSTASH_REDIS_REST_TOKEN"]){
      if(previous[key]===undefined)delete process.env[key];
      else process.env[key]=previous[key];
    }
  }
});
test("official SDK batches extraction and translation without storing interactions",async t=>{
  let request;
  t.mock.method(globalThis,"fetch",async r=>{
    request=await r.json();
    return Response.json({id:"fake",status:"completed",output_text:JSON.stringify({
      fields:{complaint:"No roads"},normalized:"No roads.",categories:["roads"],translation:"Sample translation",question:"Where?"
    }),usage:{total_tokens:42}});
  });
  const response=await generate("extract","No roads","No roads",env);
  assert.equal(request.store,false);
  assert.equal(response.tokens,42);
  assert.deepEqual(response.result.categories,["roads"]);
  assert.equal(response.result.question,"Where?");
  assert.equal(response.result.translation,"Sample translation");
});
