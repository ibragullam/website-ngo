"use client";
import {useActionState,useState} from "react";
import {fields,toggles,states,type Contact,type Letter} from "./model";
import {saveContact,updateMessage} from "./actions";
import {Cards} from "./public";

type Agents={people:{id:string;name:string}[];owner:string};
function Assignment({people,owner}:Agents){
 return <label className="cms-field">Assigned staff member<select name="owner" className="cms-input" defaultValue={owner}><option value="">Shared inbox</option>
 {people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
}
export function Profile({initial,people,owner}:Agents&{initial:Contact}){
 const [result,action,busy]=useActionState(saveContact,"");
 const [draft,setDraft]=useState(initial);
 const [preview,show]=useState(false);
 const keys=Object.keys(fields) as (keyof typeof fields)[];
 return <form action={action} className="cms-form contact-admin">
  {(["Organization details","Communication details","Location settings","Confirmation notes"] as const).map((title,i)=>
   <fieldset key={title} className="cms-panel"><legend>{title}</legend>
   {i===2&&<p>Use the verified Google Maps embed src URL only. Leave blank for directions only. Coordinates are optional and published in structured data.</p>}
   {i===3&&<p>Optional text after the inbox receipt. Do not promise email delivery.</p>}
   <div className="cms-form-grid">{keys.slice([0,7,9,13][i],[7,9,13,16][i]).map(k=>
    <label className="cms-field" key={k}>{fields[k]}<input className="cms-input" name={k} value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}
     type={k==="email"?"email":k==="directions"||k==="embed"?"url":"text"} required={keys.indexOf(k)<10}/></label>)}</div></fieldset>)}
  <fieldset className="cms-panel"><legend>Display and contact form</legend>
   <div className="cms-form-grid">{(Object.keys(toggles) as (keyof typeof toggles)[]).map(k=>
    <label key={k}><input type="checkbox" checked={draft[k]} name={k} onChange={e=>setDraft({...draft,[k]:e.target.checked})}/> {toggles[k]}</label>)}
    <label className="cms-field">Subjects · one per line<textarea className="cms-input" name="categories" rows={8} defaultValue={initial.categories.join("\n")} required/></label>
    <Assignment people={people} owner={owner}/>
   </div><p>Only settings administrators can open the inbox. Routing assigns new messages internally. No email is sent.</p>
  </fieldset>
  <div className="studio-row"><button type="button" className="cms-button cms-button-secondary" aria-expanded={preview} onClick={()=>show(!preview)}>Preview</button>
   <button className="cms-button cms-button-primary" disabled={busy}>{busy?"Saving…":"Save Changes"}</button>
   <strong role="status">{result}</strong></div>
  {preview&&<div className="contact-preview-admin" inert><Cards c={draft} l="en"/></div>}
 </form>
}
export function Manage({id,message,stamp,people}:{id:string;message:Letter;stamp:string;people:Agents["people"]}){
 const [result,action,busy]=useActionState(updateMessage,"");
 return <form className="cms-form" action={action}>
  <input type="hidden" name="id" value={id}/><input type="hidden" name="stamp" value={stamp}/>
  <Assignment people={people} owner={message.owner}/>
  <label className="cms-field">Status<select className="cms-input" defaultValue={message.status} name="status">{states.map(s=><option key={s}>{s}</option>)}</select></label>
  <label className="cms-field">Internal note<textarea maxLength={1500} className="cms-input" name="note"/></label>
  <button disabled={busy} className="cms-button cms-button-primary">Update message</button><strong role="status">{result}</strong>
 </form>
}
