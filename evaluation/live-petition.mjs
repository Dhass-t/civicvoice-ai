import {generate} from "../server/assistant.ts";
import {emptyFacts,letter,retrieve} from "../src/lib/petition-assistant.ts";
const facts={...emptyFacts,name:"Sample Resident",address:"12 Example Lane, Melur",town:"Melur",district:"Madurai",street:"Example Lane",complaint:"Streetlights are out and the road has potholes.",actions:"Please repair the road and lights.",previous:"No",duration:"4–5 years"};
const original="The street lights are out and there are potholes near Example Lane in Melur for four to five years.";
const data={language:"English",original,facts,recipient:retrieve(facts,true,false,"2027-01-01")};
let candidate;
for(const stage of ["extract","draft","review"]){
  const input=stage==="extract"?original:JSON.stringify({...data,candidate});
  const response=await generate(stage,input,original,process.env);
  console.log(JSON.stringify({stage,provider:response.provider,model:response.model,tokens:response.tokens,reason:response.reason,valid:response.result?.isValid}));
  if(!response.result){process.exitCode=1;break;}
  if(stage==="draft")candidate=letter(facts,data.recipient.office+"\n"+data.recipient.address,false,"1 January 2027",response.result.paragraphs);
}

