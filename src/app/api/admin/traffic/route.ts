import { getCmsPrincipal } from "@/lib/cms-auth";
import { trafficFilters,reportCsv } from "@/features/traffic/model";
import { trafficReport } from "@/features/traffic/report";

export async function GET(req:Request) {
  const principal=await getCmsPrincipal();
  if(!principal?.permissions.has("cms:settings"))return new Response(null,{status:403});
  const filters=trafficFilters(new URL(req.url).searchParams);
  if(!filters)return new Response("Invalid report filters.",{status:400});
  const report=await trafficReport(principal.organizationId,filters);
  return new Response("\uFEFF"+reportCsv(filters,report),{headers:{
    "Content-Type":"text/csv; charset=utf-8",
    "Content-Disposition":`attachment; filename="website-traffic-${filters.from}-${filters.to}.csv"`,
    "Cache-Control":"private, no-store",
  }});
}
