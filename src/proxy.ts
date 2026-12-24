import {staffReturnPath} from "@/lib/staff-callback";
import {projects} from "@/lib/project-directory";
import {editions} from "@/features/newsletters/catalog";
import {hosted,requestAllowed} from "@/config/runtime";
import {localPreview} from "@/config/demo";
import {NextResponse,type NextRequest} from "next/server";
import {prisma} from "@/lib/prisma";
import {formerTarget} from "@/lib/slug-history";
import {entry,pagePath,validSlug,validPageSlug,urlFor,collections} from "@/lib/navigation";
import {isLocale,type Locale} from "@/lib/locales";
import {activeJobs} from "@/features/recruitment/data";

function missing(lang:Locale){
  const [title,home]={
    en:["Page not found","Return home"],sw:["Ukurasa haupatikani","Rudi mwanzo"],fr:["Page introuvable","Retour à l’accueil"]
  }[lang];
  return new Response(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>404 · ${title}</title><style>body{font:1rem system-ui;margin:12vh auto;padding:24px;max-width:38rem;color:#19354f;background:#f8fafc}strong{font-size:3rem}a{display:inline-block;background:#285780;color:white;padding:14px 22px;border-radius:12px}@media(prefers-color-scheme:dark){body{color:#eff6fc;background:#0b1424}}</style></head><body><main><strong>404</strong><h1>${title}</h1><a href="/${lang}">${home}</a></main></body></html>`,{status:404,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
}

// Cache Components sends the shell before a page can report a missing database row.
async function check(req:NextRequest){
  const [,lang,...parts]=req.nextUrl.pathname.split("/");
  if(lang==="admin"){
    const headers = new Headers(req.headers);
    headers.set("x-staff-return",staffReturnPath(req.nextUrl.pathname,req.nextUrl.searchParams));
    return NextResponse.next({request:{headers}});
  }
  if(!isLocale(lang))return NextResponse.next();
  const path=parts.join("/");
  if(path==="work-with-us/tenders"||path==="work-with-us/consultancies"){
    const target=new URL(process.env.SITE_URL!);target.search=req.nextUrl.search;target.pathname="/"+lang+"/work-with-us/procurement";target.searchParams.set("category",path.endsWith("tenders")?"Tender":"Consultancy");return NextResponse.redirect(target,308);
  }
  if(path.startsWith("work-with-us/procurement/")){
    const slug=parts[2];if(parts.length===3&&["categories","prequalification","archive","awards"].includes(slug))return NextResponse.next();if(parts.length!==3||!validSlug(slug))return missing(lang);
    const {notices}=await import("@/features/procurement/data");
    return (await notices(lang,localPreview(req.headers.get("host")),Date.now(),slug)).length?NextResponse.next():missing(lang);
  }
  if(path.startsWith("media/newsletters/"))return editions.some(e=>path==="media/newsletters/"+e.slug)?NextResponse.next():missing(lang);
  if(projects.some(p=>p.path===path)||(entry(path)&&path!=="staff-hub"))return NextResponse.next();
  function move(path:string){
    const configured=new URL(process.env.SITE_URL||process.env.AUTH_URL||"http://localhost:3000");
    const target=new URL(path,configured.origin);
    target.search=req.nextUrl.search;
    return NextResponse.redirect(target,308);
  }
  const job=path.match(/^work-with-us\/careers\/([^/]+)(\/apply)?$/);
  const news=path.match(/^media\/news\/([^/]+)$/);
  const kind=job?"job":news?"post":"page";
  const slug=job?.[1]||news?.[1]||parts.at(-1)||"";
  if(!validSlug(slug))return missing(lang);
  const parent=parts.slice(0,-1).join("/");
  if(kind==="page"&&parent&&!Object.hasOwn(collections,parent))return missing(lang);
  const cmsSlug=parent?collections[parent]+"-"+slug:slug;
  if(kind==="page"&&!validPageSlug(cmsSlug))return missing(lang);
  const where={locale:lang,organization:{slug:process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim()||"chigaitan",deletedAt:null},
    deletedAt:null,status:"PUBLISHED" as const,publishedAt:{lte:new Date()}};
  const select={slug:true};
  const hit=job?await prisma.recruitmentJob.findFirst({where:{...activeJobs(),slug},select}):
    news?await prisma.cmsPost.findFirst({where:{...where,slug},select}):
    await prisma.cmsPage.findFirst({where:{...where,slug:cmsSlug},select});
  if(hit){
    if(kind==="page"&&pagePath(cmsSlug)!==path)return move(urlFor(lang,pagePath(cmsSlug)));
    return NextResponse.next();
  }
  const target=await formerTarget(kind,lang,kind==="page"?pagePath(cmsSlug):slug,!!job?.[2]);
  return target?move(target):missing(lang);
}
export async function proxy(req:NextRequest){
  // The Next image optimizer fetches local public files with an empty header set.
  if(req.method==="GET" && !req.headers.has("host") &&
     /^\/(?:(?:team|images\/partners|uploads\/cms|_next\/static\/media)\/)?[\w.-]+\.(?:jpe?g|png|webp|avif)$/i.test(req.nextUrl.pathname)) {
    return NextResponse.next();
  }
  const correlation=crypto.randomUUID();
  if(!requestAllowed(process.env,req.headers)) {
    console.warn(JSON.stringify({event:"origin.rejected",correlation}));
    return new Response("Invalid origin",{status:400,headers:{"Cache-Control":"no-store","X-Request-ID":correlation}});
  }
  const response=await check(req);
  response.headers.set("X-Request-ID",correlation);
  if(/^\/(?:admin|dashboard|candidate|supplier-portal)(?:\/|$)/.test(req.nextUrl.pathname)) response.headers.set("Cache-Control","private, no-store");
  if(hosted(process.env)) response.headers.set("Strict-Transport-Security","max-age=31536000");
  if(process.env.APP_ENV==="staging") response.headers.set("X-Robots-Tag","noindex, nofollow");
  if(localPreview(req.headers.get("host"))){
    response.headers.set("X-Robots-Tag","noindex, nofollow, noimageindex");
    response.headers.set("Cache-Control","private, no-store");
  }
  return response;
}
export const config={matcher:["/:path*"]};
