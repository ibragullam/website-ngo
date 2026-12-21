"use client";
import {useActionState,useState} from "react";
import type {Locale} from "@/lib/locales";
import {copy,settingsSchema,type Partner,type Options} from "./model";
import {savePartner} from "./actions";
import {PartnerCard,Showcase} from "./showcase";

function Controls({l,existing=false,settings=false}:{l:Locale;existing?:boolean;settings?:boolean}){
 return <div className="ally-tools"><input type="hidden" name="lang" value={l}/>
 <input type="hidden" name="mode" value={settings?"settings":"item"}/>
 {["Draft","Publish",...(existing?["Unpublish","Archive"]:[])].map(s=><button key={s} name="op" value={s}>{s==="Draft"?"Save draft":s}</button>)}</div>
}
export function Editor({l,initial,logos}:{l:Locale;initial:Partner;logos:{name:string;logo:string}[]}){
 const [p,set]=useState(initial);
 const [msg,action,busy]=useActionState(savePartner,"");
 const [saved,setSaved]=useState(false);
 const existing=!!initial.id||saved;
 if(!existing&&["Draft saved","Published"].includes(msg))setSaved(true);
 return <form className="ally-admin cms-panel" action={action} onReset={event=>event.preventDefault()}>
 <input type="hidden" name="original" value={existing?p.id:""}/>
 <div className="ally-fields">
 {(["name","id","alt","category","website","start","end","order"] as const).map((key,i)=><label key={key}>{["Name","Slug","Logo alt text","Category","Verified HTTPS website","Start date","End date","Display order"][i]}
 <input name={key} required={i<4||key==="order"} readOnly={key==="id"&&existing} list={key==="category"?"areas":undefined} type={["start","end"].includes(key)?"date":key==="order"?"number":key==="website"?"url":"text"} value={p[key]} onChange={e=>set({...p,[key]:e.target.value})}/></label>)}
 <datalist id="areas">{copy.en.areas.map(x=><option key={x}>{x}</option>)}</datalist>
 <label>Logo<select name="logo" required value={p.logo} onChange={e=>set({...p,logo:e.target.value})}><option value="">Choose logo</option>{logos.map(a=><option key={a.logo} value={a.logo}>{a.name}</option>)}</select></label>
 <label>Relationship<select name="relationship" value={p.relationship} onChange={e=>set({...p,relationship:e.target.value as Partner["relationship"]})}><option value="">Unspecified</option><option value="active">Active</option><option value="past">Historical</option></select></label>
 {(["short","detail"] as const).map(k=><label key={k}>{k==="short"?"Short description":"Partnership details"}<textarea name={k} value={p[k]} onChange={e=>set({...p,[k]:e.target.value})}/></label>)}
 </div>
 <label><input name="featured" type="checkbox" checked={p.featured} onChange={e=>set({...p,featured:e.target.checked})}/> Featured on homepage</label>
 <a href="/admin/cms/media" target="_blank" rel="noopener">Upload a logo in Media library, then refresh this page before editing</a>
 <div style={{maxWidth:420}}>{p.logo&&<PartnerCard p={{...p,website:p.website.startsWith("https://")?p.website:""}} l={l}/>}</div>
 <fieldset disabled={busy}><Controls l={l} existing={existing}/></fieldset><p role="status">{msg}</p>
 </form>
}

export function Settings({l,initial,items}:{l:Locale;initial:Options;items:Partner[]}){
 const [o,set]=useState(initial);
 const [width,size]=useState("100%");
 const [msg,action,busy]=useActionState(savePartner,"");
 const preview=settingsSchema.safeParse(o);
 return <form className="ally-admin cms-panel" action={action} onReset={event=>event.preventDefault()}>
 <h2>Homepage partnerships</h2>
 <div className="ally-fields">
 {(["tag","heading","intro","cta","href","speed","gap"] as const).map((k,i)=><label key={k}>{["Eyebrow","Heading","Introduction","Link label","Destination","Speed (20–70 px/s)","Gap (12–48 px)"][i]}
 <input required name={k} type={i>4?"number":"text"} value={o[k]} onChange={e=>set({...o,[k]:e.target.value})}/></label>)}
 {(["layout","position","direction","tone"] as const).map(k=><label key={k}>{k}<select name={k} value={o[k]} onChange={e=>set({...o,[k]:e.target.value})}>{settingsSchema.shape[k].options.map(x=><option key={x}>{x}</option>)}</select></label>)}
 </div>
 {(["enabled","animate"] as const).map(k=><label key={k}><input type="checkbox" name={k} checked={o[k]} onChange={e=>set({...o,[k]:e.target.checked})}/> {k}</label>)}
 <p>Leave all unchecked to use featured partners. In a custom homepage, a visible Partners block takes placement priority.</p>
 <div className="ally-fields">{items.map(p=><div key={p.id}><input type="checkbox" aria-label={p.name} name="selected" value={p.id} checked={o.selected.includes(p.id)} onChange={e=>set({...o,selected:e.target.checked?[...o.selected,p.id]:o.selected.filter(id=>id!==p.id)})}/> {p.name}</div>)}</div>
 <div className="ally-tools">{["100%","768px","375px"].map((x,i)=><button type="button" key={x} onClick={()=>size(x)}>{["Desktop","Tablet","Mobile"][i]}</button>)}</div>
 <div style={{width,maxWidth:"100%",margin:"auto"}}>{preview.success?<Showcase l={l} o={preview.data} items={items}/>:preview.error.issues[0].message}</div>
 <fieldset disabled={busy}><Controls l={l} settings/></fieldset><p role="status">{msg}</p>
 </form>
}
