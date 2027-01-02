import {retrieve,type Facts} from "./petition-assistant.ts";

// Reviewed public records only. Never query an external service with free-form location data.
const records=[
  {id:"singampunari",names:["Singampunari","சிங்கம்புணரி"],district:["Sivaganga","சிவகங்கை"],aliases:["sivagangai"],
    body:["Singampunari Town Panchayat","சிங்கம்புணரி பேரூராட்சி"],type:["Town Panchayat","பேரூராட்சி"],
    pin:"630502",phone:"04577-242939",email:"",
    source:"https://sivaganga.nic.in/directory/eo-singampunari-town-panchayat/",
    talukSource:"https://sivaganga.nic.in/directory/tahsildar-singampunari/",
    pinSource:"https://www.stationeryprinting.tn.gov.in/extraordinary/2021/323_Ex_II_2.pdf#page=26"},
  {id:"melur",names:["Melur","மேலூர்"],district:["Madurai","மதுரை"],aliases:[],
    body:["Melur Municipality","மேலூர் நகராட்சி"],type:["Municipality","நகராட்சி"],
    pin:"625106",phone:"0452-2415239",email:"commr.melur@tn.gov.in",
    source:"https://www.tnurbantree.tn.gov.in/melur/ta/contact-us-2/",
    talukSource:"https://madurai.nic.in/administrative-setup/revenue-administration/",
    pinSource:"https://www.tnurbantree.tn.gov.in/melur/ta/contact-us-2/"},
];
export type Place=typeof records[number];
export const checked="2027-01-02", expires="2027-04-01";
const norm=(s:string)=>s.trim().toLowerCase().replace(/ (district|மாவட்டம்)$/u,"");
export function findPlaces(town:string,district:string,state:string,today=new Date().toISOString().slice(0,10)){
  if(today<checked || today>=expires || (state && !/^(tamil nadu|தமிழ்நாடு)$/iu.test(state.trim()))) return [];
  return records.filter(r=>r.names.some(n=>norm(n)===norm(town)) &&
    (!district || [...r.district,...r.aliases].some(n=>norm(n)===norm(district))));
}
export function publicRecord(id:string){
  return records.find(r=>r.id===id && findPlaces(r.names[0],"","").length);
}
export async function lookup(town:string,district:string,state:string){
  const matches=findPlaces(town,district,state);
  if(matches.length!==1) return {matches,remote:false};
  const local=matches[0];
  try{
    const response=await fetch("/api/petition/place/?id="+local.id,{signal:AbortSignal.timeout(4500)});
    if(response.ok){
      const record=await response.json();
      if(JSON.stringify(record)===JSON.stringify(local)) return {matches:[record as Place],remote:true};
    }
  }catch{ /* The reviewed local snapshot also works offline. */ }
  return {matches,remote:false};
}
export function recipientFor(f:Facts,ta:boolean){
  const office=retrieve(f,true,ta);
  if(!office) return;
  const [place]=findPlaces(f.town,f.district,f.state);
  // The district directory gives no street address. Never mark a locality as a postal address.
  const localOnly=!office.address && place?.id==="singampunari" && office.source===place.source;
  const address=localOnly ? (ta?"சிங்கம்புணரி, சிவகங்கை மாவட்டம், தமிழ்நாடு":"Singampunari, Sivaganga District, Tamil Nadu")+" "+place.pin : office.address;
  return {...office,address,localOnly,place:office.source===place?.source ? place : undefined};
}
