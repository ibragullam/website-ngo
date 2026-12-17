import {staffDestination} from "@/lib/staff-routing";

export async function GET(){
  return new Response(null,{status:307,headers:{
    Location:await staffDestination(),
    "Cache-Control":"private, no-store",
    "X-Robots-Tag":"noindex, nofollow"
  }});
}
