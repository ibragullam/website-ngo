import {requireProcurement} from "@/features/procurement/data";

export async function GET(request:Request){
  await requireProcurement();
  const query=new URL(request.url).search;
  return new Response(null,{status:307,headers:{
    Location:(query?"/admin/cms/procurement"+query:"/admin/procurement/overview"),
    "Cache-Control":"private, no-store"
  }});
}
