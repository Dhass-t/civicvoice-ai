/** Exercise the production Next.js request boundary using invalid inputs only. */
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {once} from "node:events";
import next from "next";

Object.assign(process.env,{LLM_ENABLED:"true",LLM_PROVIDER:"gemini",GEMINI_API_KEY:"synthetic-invalid"});
const app=next({dev:false,hostname:"127.0.0.1"});
await app.prepare();
const server=createServer(app.getRequestHandler());
server.listen(0,"127.0.0.1");
await once(server,"listening");
try{
  const origin="http://127.0.0.1:"+server.address().port;
  const url=origin+"/api/petition/transcribe/";
  const available=await fetch(url);
  assert.deepEqual(await available.json(),{available:true});
  assert.match(available.headers.get("cache-control"),/no-store/);
  const headers={origin,"Content-Type":"audio/webm","X-Language":"ta-IN","X-Audio-Consent":"yes"};
  async function check(status,override={},size=128){
    const response=await fetch(url,{method:"POST",headers:{...headers,...override},body:Buffer.alloc(size)});
    assert.equal(response.status,status);
  }
  await check(403,{"X-Audio-Consent":"no"});
  await check(403,{origin:"https://example.invalid"});
  await check(400,{"X-Language":"fr-FR"});
  await check(400,{"Content-Type":"application/json"});
  await check(413,{},4000001);
  await check(415);
  await check(429);
  console.log("Production route: configuration, consent, origin, language, MIME, size, header and rate checks passed.");
} finally {
  server.close();
  await app.close();
}
