import {demoMode} from "@/config/demo";
import {fixtures} from "@/features/procurement/demo";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 if(!await demoMode())return new Response(null,{status:404});
 const {id}=await params;
 const n=fixtures("en",new Date().getTime()).find(x=>x.id===id);
 if(!n)return new Response(null,{status:404});
 const mark="*** DEMO ONLY • FICTIONAL • NOT FOR SUBMISSION ***";
 return new Response([mark,n.ref,n.title,n.summary,...n.sections.map(s=>mark+"\n"+s.label+"\n"+s.text),mark].join("\n\n"),{headers:{"Content-Type":"text/plain; charset=utf-8","Content-Disposition":"attachment; filename="+id+".txt","X-Robots-Tag":"noindex","Cache-Control":"private, no-store"}})
}
