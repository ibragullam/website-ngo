import type {Locale} from "@/lib/locales";

export const route="work-with-us/procurement";
export const admin="/admin/cms/procurement";
export const titles={en:"Tenders & Consultancies",sw:"Fursa za Zabuni na Ushauri",fr:"Marchés et missions de conseil"};
export const standard=["Tender","ITT","Consultancy","RFP","RFQ","EOI","RFI","Supplier Prequalification","Invitation for Bids","Procurement Award Notice","General Procurement Notice"];
export const methods=["Information only","Download only","Email","External portal","Physical delivery"] as const;
export const fields:Record<string,string[]>={
 Consultancy:["Background","Assignment objectives","Scope of work","Methodology requirements","Expected deliverables","Assignment duration","Consultant qualifications","Technical proposal requirements","Financial proposal requirements","Evaluation criteria","Terms of reference"],
 Tender:["Procurement description","Technical specifications","Required quantities","Supplier qualifications","Delivery requirements","Bid submission requirements","Evaluation criteria","Terms and conditions"],
 RFQ:["Required goods or services","Specifications","Quantities","Delivery location","Quotation requirements","Quotation validity period"],
 RFP:["Project background","Objectives","Scope of services","Technical requirements","Financial proposal requirements","Evaluation methodology"]
};
export const common=["Background","Objectives","Scope of work","Eligibility requirements","Expected deliverables","Evaluation criteria"];
export type Attachment={id:string;name:string;size:number;group:string;version:string};
export type Notice={
 codes?:string[];department?:string;year?:string; id:string;slug:string;locale:Locale;category:string;title:string;ref:string;summary:string;content:string;location:string;
 publish:string;open:string;close:string;featured:boolean;method:typeof methods[number];destination:string;instructions:string;clarification:string;
 seoTitle:string;seoDescription:string;sections:{label:string;text:string}[];docs:Attachment[];
 updates:{type:string;date:string;text:string}[];decision:string;legacy?:string;demo?:boolean
};
export type RecordState={draft:Notice;live:Notice|null;stage:string;editor:string;version:number;locked?:boolean};
export type Config={categories:string[];templates:{name:string;category:string;labels:string[]}[]};
export const initial:Config={categories:standard,templates:[]};
export const day=86400000;
export const toLocal=(iso:string)=>iso?new Date(Date.parse(iso)+3*3600000).toISOString().slice(0,16):"";
export function when(iso:string,locale:Locale="en"){
 return iso?new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Dar_es_Salaam"}).format(new Date(iso))+" EAT":"—";
}
export function status(n:Notice,now:number){
 if(n.legacy)return "Published";
 if(n.publish&&Date.parse(n.publish)>now)return "Upcoming";
 if(n.decision)return n.decision;
 if(Date.parse(n.open)>now)return "Upcoming";
 if(!n.close)return "Published";
 const left=Date.parse(n.close)-now;
 if(left<=0)return "Closed";
 if(left<=3*day)return "Closing soon";
 return n.updates.some(a=>a.type==="Extension")?"Extended":"Open";
}
export function accepting(s:string){return ["Open","Extended","Closing soon"].includes(s)}
export const publicStates=["Upcoming","Open","Closing soon","Extended","Published","Closed","Under review","Awarded","Cancelled","Archived"];
export function noticeAllowed(access:readonly string[], category:string){
 return !access.includes("tender-editor") || ["Tender","Consultancy","ITT","Invitation for Bids"].includes(category);
}
export function recordAllowed(access:readonly string[], record:RecordState){
 return noticeAllowed(access,record.draft.category)&&(!record.live||noticeAllowed(access,record.live.category));
}
export const roles={
 "Tender and Consultancy Editor":["read","create","edit","documents","tender-editor"],
 "Procurement Administrator":["read","intake","decide","evaluate","create","edit","review","approve","publish","extend","documents","award","audit","settings"],
 "Procurement Officer":["read","intake","create","edit","documents"],
 "Procurement Reviewer":["read","review"],
 "Procurement Approver":["read","decide","approve","extend","award"],
 "Content Publisher":["read","publish"],
 "Evaluation Committee Member":["read","evaluate"],
 Auditor:["read","audit"]
};
export function blank():Notice{return {id:"",slug:"",locale:"en",category:"Tender",title:"",ref:"",summary:"",content:"",location:"",publish:"",open:"",close:"",featured:false,method:"Information only",destination:"",instructions:"",clarification:"",seoTitle:"",seoDescription:"",sections:[],docs:[],updates:[],decision:""}}
