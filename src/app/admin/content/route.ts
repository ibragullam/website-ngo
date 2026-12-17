import {requireCmsPermission} from "@/lib/cms-auth";

export async function GET(request:Request){
  await requireCmsPermission("cms:read");
  const query=new URL(request.url).search;
  return new Response(null,{status:307,headers:{
    Location:"/admin/cms/library"+query,
    "Cache-Control":"private, no-store"
  }});
}
