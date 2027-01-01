import test from "node:test";
import assert from "node:assert/strict";
import {durationParts,intake,issues,retrieve,suggestions,missing,emptyFacts,letter,groundedParagraphs,information} from "../src/lib/petition-assistant.ts";
import {configured,generate,validated} from "../server/assistant.ts";

const cases=[
  ["no roads and no street lights",["roads","lights"]],
  ["no proper roads and drainage water is overflowing",["roads","drainage"]],
  ["streetlights, potholes and garbage",["lights","roads","garbage"]],
  ["theru vilakku and kuppai",["lights","garbage"]],
  ["தெருவிளக்கு, குப்பை",["lights","garbage"]],
  ["குடிநீர் மற்றும் சாக்கடை",["water","drainage"]],
  ["road pallam and saakkadai",["roads","drainage"]],
  ["garbage and drinking water",["garbage","water"]],
  ["broken roads and streetlamps",["roads","lights"]],
  ["sewage and potholes",["drainage","roads"]],
];
const durations=[["three to four years",3,4],["four to five years",4,5],["3 to 4 years",3,4],["4 to 5 years",4,5],
 ["45 years",45,45],["மூன்று முதல் நான்கு ஆண்டுகள்",3,4],["two months",2,2],["2–3 weeks",2,3],["4-6 days",4,6],["one and a half years",1.5,1.5]];
for(const [complaint,categories] of cases){
  for(const [duration,min,max] of durations){
    const raw=complaint+"; near Model Lane; "+duration+".";
    test(raw,()=>{
      const f=intake(raw),parsed=durationParts(f.duration);
      assert.equal(f.complaint,raw);assert.deepEqual(issues(raw).sort(),categories.slice().sort());
      assert.equal(parsed?.min,min);assert.equal(parsed?.max,max);
      assert.equal(suggestions(raw).length,Number(duration==="45 years"));
    });
  }
}
test("transcribed PDF regression keeps uncertainties and both issues",()=>{
  const raw="it's come and singampunari don't panchayat; no street lights no roads; not street near post office; Sivagangai district; 45 years; please all these SMS possible";
  assert.equal(suggestions(raw).length,4);assert.ok(missing(intake(raw)).includes("name"));assert.deepEqual(issues(raw).sort(),["lights","roads"]);
});
const f={...emptyFacts,name:"Sample Resident",address:"10 Model Lane, Melur",town:"Melur",district:"Madurai",street:"Model Lane",complaint:"no roads and no street lights",actions:"Please inspect both assets.",previous:"No"};
test("verified authority requires local ownership, district and supported state",()=>{
  assert.equal(retrieve(f,false),undefined);assert.equal(retrieve({...f,district:"Bengaluru"},true),undefined);
  assert.equal(retrieve({...f,state:"Kerala"},true),undefined);
  assert.match(retrieve({...f,localBody:"Melur Corporation"},true,false,"2027-01-01").office,/Commissioner/);
  assert.equal(retrieve({...f,town:"Singampunari",district:"Sivagangai"},true,false,"2027-01-01").address,"");
  assert.equal(retrieve(f,true,false,"2028-01-01"),undefined);
});
test("no previous reference or raw labels in final letter",()=>{
  const text=letter(f,"Municipal Commissioner",false,"1 January 2027");
  assert.match(text,/Subject – .*street lighting.*roads|Subject – .*roads.*street lighting/);assert.doesNotMatch(text,/Reference|undefined|null/);
});
test("unconfigured provider makes zero network calls",async()=>{
  assert.equal(configured({CIVICVOICE_PROVIDER:"gemini"}),"deterministic");
  assert.equal((await generate("extract","x","x",{},()=>assert.fail())).reason,"unconfigured");
});
test("invalid structured output is retried once",async()=>{
  let calls=0;const result=await generate("extract","x","x",{CIVICVOICE_PROVIDER:"ollama"},async()=>{calls++;return Response.json({message:{content:"not JSON"}});});
  assert.equal(calls,2);assert.equal(result.provider,"deterministic");
});
test("provider deadline and quota do not trigger extra calls",async()=>{
  for(const [reason,send] of [["timeout",()=>{throw new DOMException("timeout","TimeoutError");}],["rate-limited",()=>new Response(null,{status:429})]]){
    assert.equal((await generate("draft","x","x",{CIVICVOICE_PROVIDER:"ollama"},send)).reason,reason);
  }
});
test("extraction drops unsupported facts and injected authority keys",()=>{
  assert.deepEqual(validated("extract",'{"fields":{"name":"Invented","office":"Minister","street":"Model Lane"}}',"Model Lane"),{fields:{street:"Model Lane"}});
});
test("review rejection overrides model approval",()=>{
  const r={isValid:true,requiresUserConfirmation:false,errors:[],missingFields:[],warnings:[],suggestedCorrections:[],unsupportedClaims:["invented injury"]};
  assert.equal(validated("review",JSON.stringify(r),"").isValid,false);
});
test("Gemini transport accepts structured content and counts tokens",async()=>{
  const result=await generate("draft","data","",{CIVICVOICE_PROVIDER:"gemini",GEMINI_API_KEY:"fixture"},async(url,request)=>{
    assert.match(url,/generateContent$/);assert.equal(request.headers["x-goog-api-key"],"fixture");
    return Response.json({usageMetadata:{totalTokenCount:15},candidates:[{content:{parts:[{text:'{"paragraphs":["Sample."]}'}]}}]});
  });
  assert.equal(result.tokens,15);assert.deepEqual(result.result.paragraphs,["Sample."]);
});

test("review guard rejects extra numbers and loss of secondary issues",()=>{
  assert.equal(groundedParagraphs(["No roads and no street lights for 99 years"],f,false),false);
  assert.equal(groundedParagraphs(["No roads"],f,false),false);
  assert.equal(groundedParagraphs(["No roads and no street lights"],f,false),true);
});
test("English-only prose cannot pass the Tamil review guard",()=>{
  assert.equal(groundedParagraphs(["No roads and no street lights"],f,true),false);
});
test("citizen review promotes supplied fields and leaves absent personal details blank",()=>{
  assert.deepEqual(information(f,false,true).confirmedFields,[]);
  assert.ok(information(f,true,true).confirmedFields.includes("name"));
  assert.ok(!information(f,true,true).confirmedFields.includes("phone"));
});
test("transcript duration conflict forces a correction before drafting",()=>{
  assert.ok(missing({...f,complaint:"No roads for 45 years",duration:"4–5 years"}).includes("complaint"));
});

test("reviewed prose keeps the confirmed site and requested action in both languages",()=>{
  for(const tamil of [false,true]){
    const body=tamil?"சாலை வசதி இல்லை.":"I report a lack of roads.";
    const text=letter({...f,street:"Park Lane"},"Office",tamil,"2027",[body]);
    assert.ok(text.includes((tamil?"பாதிக்கப்பட்ட இடம் – ":"Affected location – ")+"Park Lane, Melur, Madurai"));
    assert.ok(text.includes(body));
    assert.ok(text.includes((tamil?"கோரிக்கைகள்":"Requested action")+"\n\n1. "+f.actions));
  }
});
