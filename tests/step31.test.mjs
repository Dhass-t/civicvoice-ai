import test from "node:test";
import assert from "node:assert/strict";
import samples from "./step31.json" with {type:"json"};
import {parseStatement,complete,change} from "../src/lib/intake-review.ts";
import {missing,issues,letter} from "../src/lib/petition-assistant.ts";
import {findPlaces,recipientFor} from "../src/lib/places.ts";
import {extractionSchema,unpack} from "../server/extraction.ts";
import {prepare} from "../server/cloud.ts";
const check=(s,ta=false)=>{
  const review=parseStatement(s,ta);
  return complete(review,ta,findPlaces(review.facts.town,review.facts.district,review.facts.state)[0]);
};
for(const [lang,s] of Object.entries(samples)){
  test(lang+" complete intake through reviewed letter",()=>{
    const ta=lang==="ta";
    const r=check(s,ta),f=r.facts;
    assert.deepEqual(missing(f),[]);
    assert.equal(f.name,ta?"தாசரதன்":"Dhasarathan");
    assert.equal(f.houseNumber,"12");
    assert.equal(f.street,ta?"வடக்கு தெரு":"North Street");
    assert.equal(f.landmark,ta?"அஞ்சலகம்":"Post Office");
    assert.equal(f.town,ta?"சிங்கம்புணரி":"Singampunari");
    assert.equal(f.district,ta?"சிவகங்கை":"Sivaganga");
    assert.equal(f.state,ta?"தமிழ்நாடு":"Tamil Nadu");
    assert.equal(f.taluk,f.town);
    assert.equal(f.duration,ta?"4 முதல் 5 ஆண்டுகள்":"4–5 years");
    assert.equal(f.localBody,ta?"சிங்கம்புணரி பேரூராட்சி":"Singampunari Town Panchayat");
    assert.equal(f.enclosures,ta?"புகைப்படங்கள்":"Photographs");
    assert.deepEqual(issues(f.complaint).sort(),["lights","roads"]);
    const recipient=recipientFor(f,ta);
    assert.equal(recipient.localOnly,true);
    assert.match(recipient.address,/630502/);
    const text=letter(f,recipient.office+"\n"+recipient.address,ta,"2027");
    for(const k of ["name","address","street","landmark","complaint","duration"])assert.ok(text.includes(f[k]),k);
    assert.ok(!text.includes(f.enclosures));
    const edit=change(r,{houseNumber:"28"},ta,"voice");
    assert.ok(edit.facts.address.startsWith("28,"));
    assert.equal(edit.facts.street,f.street);
    assert.equal(edit.facts.name,f.name);
  });
}
test("residence is separate from another affected site, restricted routing stays blocked",()=>{
  const r=check("I live in North Street near the post office in Singampunari, Sivaganga. No streetlights on Lake Road in Melur, Madurai.");
  assert.equal(r.facts.homeStreet,"North Street");
  assert.equal(r.facts.homeTown,"Singampunari");
  assert.equal(r.facts.town,"Melur");
  assert.equal(r.facts.street,"Lake Road");
  assert.equal(recipientFor({...r.facts,complaint:"Private highway streetlights"},false),undefined);
  assert.equal(findPlaces("Melur","Sivaganga","").length,0);
  assert.equal(findPlaces("Melur","Madurai","","2028-01-01").length,0);
});
test("full transcript requires explicit consent and nested values require spoken evidence",()=>{
  const text=samples.en;
  assert.equal(prepare("extract",JSON.stringify({text,fullTranscriptConsent:true})).text,text);
  assert.ok(!prepare("extract",JSON.stringify({text})).text.includes("Dhasarathan"));
  const blank=s=>s.type==="object"?Object.fromEntries(Object.entries(s.properties).map(([k,v])=>[k,blank(v)])):s.type==="array"?[]:null;
  const data=blank(extractionSchema);
  data.applicant.fullName="Dhasarathan";
  data.applicant.houseNumber="987";
  data.uncertainFields=["email","phone","previous","enclosures","street"];
  data.affectedLocation.street="North Street";
  data.complaint.requestedActions=["install streetlights","provide proper road facilities"];
  const result=unpack(data,text);
  assert.deepEqual(result.fields,{name:"Dhasarathan",street:"North Street",actions:"install streetlights\nprovide proper road facilities"});
  assert.deepEqual(result.uncertainFields,["houseNumber","street"]);
  assert.deepEqual(parseStatement(text,false,result).uncertain,["street"]);
  assert.throws(()=>unpack({...data,recipient:"Minister"},text));
  assert.throws(()=>unpack({...data,applicant:{}},text));
});
