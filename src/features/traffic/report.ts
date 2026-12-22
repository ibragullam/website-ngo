import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { fillDays, type Counts, type Filters, type Page } from "./model";

export function trafficMode() {
  if (process.env.NGO_DEMO==="true" || process.env.WEBSITE_TRAFFIC==="off") return "off";
  if (process.env.APP_ENV==="production") return "live";
  if (process.env.APP_ENV==="test" && process.env.WEBSITE_TRAFFIC==="preview") return "preview";
  return "off";
}

export async function trafficReport(organizationId:string, filters:Filters) {
  const {from,to,device,path,language}=filters;
  // PostgreSQL recomputes distinct visitors for each scope, including the whole period.
  const rows=await prisma.$queryRaw<Array<{day:string|null;path:string|null;visitors:bigint;views:bigint}>>(Prisma.sql`
    SELECT to_char("day",'YYYY-MM-DD') AS day, "path", COUNT(DISTINCT "visitor") AS visitors, SUM("views") AS views
    FROM "WebsiteTraffic"
    WHERE "organizationId"=${organizationId}::uuid AND "day" BETWEEN ${from}::date AND ${to}::date
      ${device ? Prisma.sql`AND "device"=${device}` : Prisma.empty}
      ${language ? Prisma.sql`AND left("path",3)=${"/"+language}` : Prisma.empty}
      ${path ? Prisma.sql`AND "path"=${path}` : Prisma.empty}
    GROUP BY GROUPING SETS ((), ("day"), ("path"))
  `);
  const days=new Map<string,Counts>();
  const pages:Page[]=[];
  let total:Counts={visitors:0,views:0};
  for(const row of rows){
    const counts={views:Number(row.views??0),visitors:Number(row.visitors)};
    if(row.day) days.set(row.day,counts);
    else if(row.path) pages.push({path:row.path,...counts});
    else total=counts;
  }
  pages.sort((a,b)=>b.views-a.views || a.path.localeCompare(b.path));
  return {...total,daily:fillDays(filters,days),pages};
}
