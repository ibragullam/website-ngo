"use client";
import Image from "next/image";
import {useActionState,useState} from "react";
import {icons,languages,type TrainingRecord} from "./model";
import {saveModule} from "./actions";

export function ModuleEditor({item,images}:{item:TrainingRecord;images:{src:string;name:string}[]}){
 const {draft:m,status,live}=item;
 const [message,submit,busy]=useActionState(saveModule,"");
 const [photo,setPhoto]=useState(m.photo);
 return <details className="cms-panel training-editor">
  <summary>{m.order}. {m.en.title} · {status}{status==="Draft"&&live?" (previous version live)":""}</summary>
  <form className="ally-admin" action={submit} onReset={e=>e.preventDefault()}>
   <input type="hidden" name="id" value={m.id}/>
   <Image src={photo} alt="Selected module photograph" unoptimized width={320} height={180} style={{width:320,maxWidth:"100%",height:180,objectFit:"cover",borderRadius:14}}/>
   <div className="ally-fields">
    <label>Photograph<select name="photo" value={photo} onChange={e=>setPhoto(e.target.value)}>{images.map(x=><option key={x.src} value={x.src}>{x.name}</option>)}</select></label>
    <label>Icon<select name="icon" defaultValue={m.icon}>{icons.map(i=><option key={i}>{i}</option>)}</select></label>
    <label>Display order<input required name="order" type="number" min="1" max="999" defaultValue={m.order}/></label>
   </div>
   {languages.map((l,i)=><fieldset key={l}>
    <legend>{["English","Kiswahili","French"][i]}</legend>
    <div className="ally-fields">
     <label>Title<input name={l+".title"} required maxLength={120} defaultValue={m[l].title}/></label>
     <label>Image description<input name={l+".alt"} required maxLength={200} defaultValue={m[l].alt}/></label>
    </div>
    <div className="ally-fields">
     <label>Summary<textarea name={l+".summary"} rows={4} required maxLength={350} defaultValue={m[l].summary}/></label>
     <label>Expanded details<textarea name={l+".detail"} rows={6} required maxLength={1600} defaultValue={m[l].detail}/></label>
    </div>
   </fieldset>)}
   <fieldset className="ally-tools" disabled={busy}>{["Draft","Publish","Unpublish"].map(op=><button name="op" value={op} key={op}>{op==="Draft"?"Save draft":op}</button>)}</fieldset>
   <p role="status">{message}</p>
  </form>
 </details>
}
