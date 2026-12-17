import {requireProcurement} from "@/features/procurement/data";

export async function GET(request:Request){
  await requireProcurement();
  const query=new URL(request.url).search;
  return new Response(null,{status:307,headers:{
    Location:"/admin/cms/procurement"+query,
    "Cache-Control":"private, no-store"
  }});
}
