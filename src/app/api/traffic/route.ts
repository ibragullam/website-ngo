import { createHmac } from "node:crypto";
import { z } from "zod";
import { findCmsOrganizationId } from "@/features/cms/shared";
import { allowRecruitmentAttempt } from "@/features/recruitment/rate-limit";
import { trafficMode } from "@/features/traffic/report";
import { devices,eatDay,publicPath,shift } from "@/features/traffic/model";
import { isSameOriginMutation } from "@/lib/recruitment-api";
import { logFailure } from "@/lib/operational-log";
import { prisma } from "@/lib/prisma";

const payload=z.object({id:z.uuid(),path:z.string().refine(publicPath),device:z.enum(devices)}).strict();
let lastCleanup = "";
const done=()=>new Response(null,{status:204});
export async function POST(req:Request) {
  if(trafficMode()==="off")return done();
  if(!isSameOriginMutation(req))return new Response(null,{status:403});
  if(req.headers.get("dnt")==="1"||req.headers.get("sec-gpc")==="1"||
     /bot\b|crawler|spider|preview|lighthouse|facebookexternalhit/i.test(req.headers.get("user-agent")||""))return done();
  const size=Number(req.headers.get("content-length"));
  if(!(size>0&&size<=1024)||req.headers.get("content-type")!=="application/json")return new Response(null,{status:400});
  const parsed=payload.safeParse(await req.json().catch(()=>null));
  if(!parsed.success)return new Response(null,{status:400});
  const {id,path,device}=parsed.data;
  try {
    const organizationId=await findCmsOrganizationId();
    if(!await allowRecruitmentAttempt("traffic",organizationId+":"+id,120,60000))return new Response(null,{status:429});
    const visitor=createHmac("sha256",process.env.AUTH_SECRET!).update("traffic:"+organizationId+":"+id).digest("hex");
    const today=eatDay();
    const key={organizationId,day:new Date(today),path,device,visitor};
    await prisma.websiteTraffic.upsert({
      where:{organizationId_day_path_device_visitor:key},
      create:key,update:{views:{increment:1}},
    });
    if(lastCleanup!==today) {
      await prisma.websiteTraffic.deleteMany({where:{organizationId,day:{lt:new Date(shift(today,-365))}}});
      lastCleanup=today;
    }
    return done();
  }catch(error){
    logFailure("traffic.record",error);
    return new Response(null,{status:503});
  }
}
