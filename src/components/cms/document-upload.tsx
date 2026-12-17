"use client";
import {useActionState,useRef,useState} from "react";
import {UploadCloud} from "lucide-react";
import {uploadDocument} from "@/features/cms/documents";

export function DocumentUpload({procurement=false}:{procurement?:boolean}){
 const [status,action,busy]=useActionState(uploadDocument,"");
 const [over,hover]=useState(false);
 const file=useRef<HTMLInputElement>(null);
 return <form className="studio" action={action}>
 {procurement&&<input type="hidden" name="purpose" value="procurement"/>}
 <label className="doc-drop" data-over={over} onDragOver={e=>{e.preventDefault();hover(true)}} onDragLeave={()=>hover(false)}
 onDrop={e=>{e.preventDefault();hover(false);if(file.current&&e.dataTransfer.files.length===1)file.current.files=e.dataTransfer.files}}>
 <UploadCloud aria-hidden/>Drop one PDF or text document here, or choose a file · 5 MB maximum
 <input type="file" ref={file} aria-label="PDF or text" name="document" accept=".pdf,.txt" required/></label>
 <div className="studio-row"><input name="tags" aria-label="Document tags" placeholder="Tags, category, year"/><button disabled={busy}>Upload privately</button><span role="status">{status}</span></div>
 </form>
}
