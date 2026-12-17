import {chromium} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
export async function auditPortals({base,staff,user,appId,jobId}){
 const dir="docs/design/screenshots/portals";
 await mkdir(dir,{recursive:true});
 const browser=await chromium.launch();
 const report={checks:0,errors:[],overflow:[],axe:[]};
 const sizes=[[320,568],[375,667],[390,844],[412,915],[768,1024],[820,1180],[1024,768],[1280,800],[1366,768],[1440,900],[1920,1080],[2560,1440],[3840,2160]];
 try{
 for(const theme of ["light","dark"]){
 for(const [auth,paths] of [[user,["dashboard","en/work-with-us/careers/other-1/apply"]],[staff,["admin",...["posts","posts/new","pages","pages/new","media","tags","categories","users","users/new","settings"].map(x=>"admin/cms/"+x),"admin/recruitment","admin/recruitment/jobs","admin/recruitment/jobs/new","admin/recruitment/jobs/"+jobId+"/edit","admin/recruitment/applications","admin/recruitment/applications/"+appId]]]){
 const ctx=await browser.newContext({colorScheme:theme,reducedMotion:"reduce"});
 await ctx.addCookies(auth.split(/; */).filter(s=>s.includes("session-token")).map(s=>({name:s.split("=")[0],value:s.slice(s.indexOf("=")+1),url:base,httpOnly:true,sameSite:"Lax"})));
 const p=await ctx.newPage();
 p.on("pageerror",e=>report.errors.push(e.message.slice(0,100)));
 for(const path of paths){
 const id=path.replace(jobId,"job").replace(appId,"application").replaceAll("/","-");
 const resp=await p.goto(base+"/"+path,{waitUntil:"networkidle"});
 if(!resp.ok()||new URL(p.url()).pathname!=="/"+path){report.errors.push([id,resp.status(),new URL(p.url()).pathname]);continue}
 for(const [width,height] of sizes){
 await p.setViewportSize({width,height});
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const w=await p.evaluate(()=>document.documentElement.scrollWidth);
 if(w>width+1)report.overflow.push([id,theme,width,w]);
 report.checks++;
 if([390,1440].includes(width)&&["admin","dashboard","admin-recruitment","admin-recruitment-jobs","admin-cms-posts-new","en-work-with-us-careers-other-1-apply"].includes(id))await p.screenshot({path:dir+"/"+id+"-"+width+"-"+theme+".jpg",animations:"disabled"});
 if(id==="admin"&&width===390){
 await p.locator(".drawer-switch").click({timeout:4000});
 await p.locator(".workspace-drawer").waitFor({timeout:3000});
 await p.keyboard.press("Escape");
 }
 if(width===1440){
 await p.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
 const v=await p.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}})).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target.join(" "),n.failureSummary.slice(0,200),document.querySelector(n.target[0])?.parentElement?.className])]));
 if(v.length)report.axe.push([id,theme,v]);
 if(id==="admin-recruitment-jobs"){
 await p.locator("th button").first().click({timeout:4000});
 await p.locator('th[aria-sort="ascending"]').first().waitFor({timeout:3000});
 }
 }
 }
 console.log(id,theme,report.checks);
 }
 await ctx.close();
 }
 }
 }finally{await browser.close();await writeFile(dir+"/results.json",JSON.stringify(report,null,2));}
 if(report.errors.length||report.overflow.length||report.axe.length) throw Error("Review portal results");
}
