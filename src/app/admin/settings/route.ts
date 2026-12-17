import {requireCmsPermission} from "@/lib/cms-auth";

export async function GET(request:Request){
  await requireCmsPermission("cms:settings");
  const query=new URL(request.url).search;
  return new Response(null,{status:307,headers:{
    Location:"/admin/cms/settings"+query,
    "Cache-Control":"private, no-store"
  }});
}
