import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
const demo=process.env.PROC_DEMO||"http://127.0.0.1:3010",live=process.env.PROC_NORMAL||"http://localhost:3000";
const path="/en/work-with-us/procurement";
const b=await chromium.launch();
try{
 await mkdir("docs/testing/procurement",{recursive:true});
 for(const [host,sample] of [[live,false],[demo,true]]){
 for(const target of [path+"/demo-001","/api/procurement-samples/demo-001"]){
 const r=await fetch(host+target);assert.equal(r.status,sample?200:404);
 if(sample){assert.match(r.headers.get("x-robots-tag"),/noindex/);assert.match(await r.text(),/DEMO/)}
 }
 const sitemap=await (await fetch(host+"/sitemap.xml")).text();
 assert.equal(sitemap.includes(path),!sample);assert.ok(!sitemap.includes("demo-001"));
 for(const key of ["tenders","consultancies"]){
 const moved=await fetch(host+"/en/work-with-us/"+key+"?ref=qa",{redirect:"manual"});assert.equal(moved.status,308);assert.match(moved.headers.get("location"),/ref=qa/);
 }
 }
 const p=await b.newPage({reducedMotion:"reduce"});
 p.setDefaultTimeout(9000);
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message.slice(0,90)));
 let checks=0;
 for(const suffix of ["","/demo-003"]){
 await p.goto(demo+path+suffix);await p.locator(".pc h1").first().waitFor();
 for(const mode of ["light","dark"]){
 await p.evaluate(m=>document.documentElement.classList.toggle("dark",m==="dark"),mode);
 for(const width of [320,375,390,412,768,820,1024,1280,1366,1440,1920,2560,3840]){
 await p.setViewportSize({width,height:970});await p.evaluate(()=>document.fonts.ready);
 const delta=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 if(delta>1)errors.push([suffix,width,delta]);
 checks++;
 if([390,1440].includes(width))await p.screenshot({path:"docs/testing/procurement/"+(suffix?"notice":"board")+width+mode+".jpg"});
 }
 }
 }
 await p.goto(demo+path);await p.locator(".pc-card").first().waitFor();
 await p.getByRole("button",{name:"Next",exact:true}).click();
 await p.getByRole("button",{name:"RFQ",exact:true}).click();
 assert.equal(await p.locator(".pc-card").count(),2);
 await p.getByRole("button",{name:"Archive",exact:true}).click();
 assert.equal(await p.locator(".pc-card").count(),2);
 await p.setViewportSize({width:320,height:700});
 await p.locator(".pc-mobile").click();await p.locator("dialog[open]").getByLabel("Status").selectOption("Cancelled");
 await p.locator("dialog[open] .pc-primary").click();
 assert.equal(await p.locator(".pc-card").count(),1);
 console.log(checks,"layout checks, filters, pagination, redirects, sample and sitemap isolation",errors);assert.deepEqual(errors,[]);
}finally{await b.close()}
