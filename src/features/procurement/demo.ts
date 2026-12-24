import "server-only";
import {day,blank,fields,common,type Notice} from "./model";
import type {Locale} from "@/lib/locales";
const samples=[
 ["Tender","Supply and delivery of ICT equipment","Supply 24 laptops with encrypted storage, setup guides and a two-year warranty."],
 ["Consultancy","Baseline assessment consultancy","Design a household survey, pilot the questionnaire and submit anonymized baseline tables."],
 ["RFP","Website and digital platform development","Deliver accessible page templates, a migration plan and administrator training."],
 ["RFQ","Field learning materials","Quote for 300 bound workbooks and 12 sets of facilitator cards."],
 ["Supplier Prequalification","Supplier prequalification for professional services","Describe team capacity and provide evidence of two similar assignments."],
 ["Tender","Provision of internet connectivity services","Connect three sites with a managed link and provide a service-level agreement."],
 ["Consultancy","Endline project evaluation","Evaluate delivery against the baseline and document lessons for future programming."],
 ["RFQ","Workshop interpretation","Provide bilingual interpretation and headsets for four events."],
 ["Tender","Supply of office furniture","Supply 32 desks and adjustable chairs including installation."],
 ["Consultancy","Strategic plan development","Facilitate three planning workshops and prepare a three-year results framework."],
 ["RFP","Community enterprise training","Design and deliver six training modules with follow-up coaching."],
 ["Consultancy","Financial management capacity building","Assess controls and deliver a practical budgeting toolkit."],
 ["Tender","Monitoring and evaluation equipment","Supply 16 field tablets with protective cases and offline data collection."],
 ["RFQ","Printing of annual reports","Quote for 200 full-colour copies with proofs and delivery."],
 ["Consultancy","Program learning review","Review implementation records and facilitate a validation workshop."],
 ["Tender","Solar power systems","Supply and commission backup power for two training rooms."],
 ["RFP","Regional logistics support","Design a delivery schedule for training materials across four districts."],
 ["EOI","Community research partners","Describe participatory research experience and proposed safeguarding controls."],
 ["Procurement Award Notice","Training venue framework award","Fictional award following technical and financial review."]
];
export function fixtures(locale:Locale,now:number):Notice[]{
 const today=Math.floor((now+10800000)/day)*day-10800000;
 return samples.map(([category,title,summary],i)=>{
 const date=(offset:number,h=16)=>new Date(today+offset*day+h*3600000).toISOString();
 const decision=({12:"Cancelled",13:"Closed",14:"Under review",15:"Archived",16:"Archived",18:"Awarded"} as Record<number,string>)[i]||"";
 const slug="demo-"+String(i+1).padStart(3,"0");
 const labels=fields[category]||common;
 return {...blank(),codes:["HIH/0"+(i+1)+"/2027"],year:"2027",id:slug,locale,slug,category,title,summary,ref:"DEMO-2026-"+String(i+1).padStart(3,"0"),
 demo:true,featured:i<3,location:["Arusha","Dodoma","Dar es Salaam","Mwanza"][i%4],publish:date(-23-i,9),open:date(i===17?2:-20-i,9),close:date(decision?-6:i<2?i+1:6+i),decision,
 content:summary+" This fictional exercise illustrates how to compare technical quality, delivery capacity and total cost.",
 sections:[{label:labels[1],text:summary},{label:"Eligibility requirements",text:"Relevant registration, two recent references and a signed conflict-of-interest declaration."},{label:"Evaluation criteria",text:"Technical quality 60%, delivery plan 15%, total cost 25%."}],
 method:"Download only",instructions:"Sample only. Do not send proposals or personal data.",
 docs:[{id:slug,name:category==="Consultancy"?"Sample terms of reference":"Sample requirements",size:0,group:category,version:i===2?"2":"1"}],
 updates:i===2||i===4||i===6||i===12||i===18?[{date:date(-7),type:i===2?"Extension":i===12?"Cancellation":i===18?"Award":"Clarification",text:i===2?"The sample deadline was extended by seven days.":i===12?"This example notice was withdrawn.":i===18?"Fictional award to Demo Supplier A.":"Include a delivery schedule and specify the lead contact in the sample response."}]:[]}
 })
}
