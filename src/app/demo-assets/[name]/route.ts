import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {demoMode} from "@/config/demo";

export async function GET(_:Request,{params}:{params:Promise<{name:string}>}){
  const {name}=await params;
  if(!await demoMode()||!/^([0-9]|10|11|900|1672)\.webp$/.test(name))return new Response(null,{status:404});
  const data=await readFile(join(process.cwd(),"src/data/demo/images",name));
  return new Response(new Uint8Array(data),{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store","X-Robots-Tag":"noindex, noimageindex"}});
}
