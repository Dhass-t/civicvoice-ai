import {authorityKinds} from "../src/lib/authority-kind.ts";
import {recognitionProvider} from "../src/lib/speech.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {advance,reviewCorrection,extract,initial,emptyDraft} from "../src/lib/draft.ts";
import {durationFact,personalFacts,correctedAddress,unclearDuration} from "../src/lib/spoken-facts.ts";
import {route} from "../src/lib/routing.ts";
import {createPetition} from "../src/lib/petition.ts";

const day = "2026-12-31";
const categories = ["lights","roads","water","garbage","drainage"];
const words = ["streetlight","pothole","drinking water","garbage","blocked drain"];
const taWords = ["தெருவிளக்கு","சாலை குழி","குடிநீர்","குப்பை","சாக்கடை"];
const state = overrides => ({phase:"confirmed",skipped:[],draft:{...emptyDraft,
  location:"Model Lane",district:"Madurai",authority:"Melur Corporation",service:"municipal",
  description:"streetlight failed",category:"lights", ...overrides}});
for(const [i,n] of ["one","two","three","four","five","six","seven","eight","nine","ten"].entries()){
  for(const unit of ["years","months"]) test("number words "+n+" "+unit,()=>{
    assert.equal(durationFact("for "+n+" "+unit),(i+1)+" "+unit);
  });
  test("ranges "+n,()=>assert.equal(durationFact(n+" to "+(i+2)+" years"),(i+1)+"–"+(i+2)+" years"));
  test("identifiers "+i,()=>{
    assert.equal(durationFact("House number "+(324+i)),"");
    assert.equal(personalFacts("Ward number "+(24+i)).ward,String(24+i));
    assert.equal(personalFacts("PIN code "+(625106+i)).pin,String(625106+i));
  });
}
for(const [input,want] of [["Three to four years","3–4 years"],["3 to 4 years","3–4 years"],
  ["மூன்று முதல் நான்கு ஆண்டுகள்","3 முதல் 4 ஆண்டுகள்"],["மூணு நாலு வருஷமா","சுமார் 3–4 ஆண்டுகள்"],
  ["Two and a half years","2.5 years"],["ஆறு மாதங்களாக","6 மாதங்களாக"],["PIN code 625106",""],["on 2026-12-31",""]])
  test(input,()=>assert.equal(durationFact(input),want));

for(const [i,category] of categories.entries()){
  for(const duration of ["four years","3 to 4 years","two and a half years"]){
    for(const cue of [words[i],taWords[i]]) test("facts "+cue+" "+duration,()=>{
      const d=extract(cue+" at Sample Road for "+duration+", Madurai district; my name is Sample; home address: 324 Model Lane");
      assert.equal(d.category,category); assert.equal(d.location,"Sample Road");
      assert.equal(d.address,"324 Model Lane");assert.equal(d.name,"Sample");assert.equal(d.duration,durationFact(duration));
    });
  }
  for(const [field,answer,want] of [["duration","இல்லை, மூன்று வருடம் இல்லை, நான்கு வருடம்.","4 வருடம்"],
    ["authority","மேலூர் நகராட்சி தான்.","மேலூர் நகராட்சி தான்."],["location","அது காந்தி தெரு இல்லை, நேரு தெரு.","நேரு தெரு"],
    ["action","Inspect the fixture","Inspect the fixture"]]){
    test("correct "+category+" "+field,()=>{
      const s=state({category,name:"Sample",address:"House number 324"});
      const result=advance({...s,phase:"ask",field},{type:"answer",value:answer});
      assert.equal(result.draft[field],want);assert.equal(result.draft.address,s.draft.address);
      assert.equal(result.draft.name,s.draft.name);assert.equal(result.draft.category,category);
    });
  }
  for(const [override,id] of [[{},"melur"],[{district:"Chennai"},"general"],[{description:"private road"},"general"],
    [{authority:"unknown"},"general"],[{service:""},"general"],[{district:"Bengaluru"},undefined]]){
    test("route "+category+" "+JSON.stringify(override),()=>assert.equal(route(state({category,...override}),day)?.id,id));
  }
  for(const [locale,variants] of [["ta-IN",4],["en-IN",3]]){
    for(let variant=0;variant<variants;variant++)test("letter "+locale+" "+category+" "+variant,()=>{
      const s=state({name:variant?"Sample":"",address:variant?"House 324":"",category,
        description:locale==="ta-IN"?taWords[i]:words[i],reference:variant===2?"REF/7":"",action:"Inspect"});
      const p=createPetition(s,locale,day);
      assert.equal(p.sender,variant?"Sample\nHouse 324":"");assert.ok(p.recipient.includes("625106"));
      assert.ok(p.subject.trim());assert.equal(p.reference,s.draft.reference);assert.equal(p.action,"Inspect");
      assert.equal(p.description,s.draft.description);assert.equal(p.evidence,"");
    });
  }
}
test("review speech targets only named facts and requires renewed confirmation",()=>{
  const s = state({name:"குமார்",address:"வீட்டு எண் 12, மாதிரி தெரு",duration:"3 வருடம்"});
  for (const [utterance,key,want] of [
    ["என் பெயர் குமார் இல்லை, ராஜா.","name","ராஜா"],["வீட்டு எண் 12 இல்லை, 21.","address","வீட்டு எண் 21, மாதிரி தெரு"],
    ["இல்லை, மூன்று வருடம் இல்லை, நான்கு வருடம்.","duration","4 வருடம்"],
    ["அது காந்தி தெரு இல்லை, நேரு தெரு.","location","நேரு தெரு"],["மேலூர் நகராட்சி தான்.","authority","Melur Municipality"]]){
    const changed=reviewCorrection(s,utterance);
    assert.equal(changed.draft[key],want);
    assert.notEqual(changed.phase,"confirmed");
    assert.equal(changed.draft.description,s.draft.description);
  }
});
test("authority type hints do not assign an office or contact",()=>{
  for(const [input,kind] of [["கிராம ஊராட்சி","village"],["panchayat union","union"],["பேரூராட்சி","town"],["Collectorate","collector"],
    ["Taluk","taluk"],["TNPDCL","power"],["Highway","highways"],["Metrowater","water"],["நலத்துறை","welfare"],["மாநகராட்சி","corporation"],["நகராட்சி","municipality"]]){
    assert.deepEqual(authorityKinds(input).map(row=>row[0]),[kind]);
  }
});
test("interim and duplicate events cannot publish a second answer",()=>{
  let instance;
  class Mock { constructor(){instance=this} start(){} abort(){} }
  const events=[];
  recognitionProvider({SpeechRecognition:Mock}).start("en-IN",e=>events.push(e));
  const result=instance.onresult;
  const piece=(transcript,isFinal)=>Object.assign([{transcript}],{isFinal});
  result({resultIndex:0,results:[piece("324",false)]});
  assert.equal(events.length,0);
  const final={resultIndex:1,results:[piece("3 to",true),piece("4 years",true)]};
  result(final);result(final);
  assert.deepEqual(events,[{type:"result",text:"3 to 4 years"}]);
});
test("context guards",()=>{
  assert.ok(unclearDuration("324"));assert.ok(unclearDuration("324 years"));
  assert.equal(correctedAddress("வீட்டு எண் 12, மாதிரி தெரு","வீட்டு எண் 12 இல்லை, 21."),"வீட்டு எண் 21, மாதிரி தெரு");
  assert.equal(advance({...initial,field:"duration"},{type:"answer",value:"324"}).field,"duration");
  assert.equal(route(state({}),"2027-03-31"),undefined);
});
