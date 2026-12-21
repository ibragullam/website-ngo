import {chromium} from "playwright";
import {createRequire} from "node:module";
import {mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
const b=await chromium.launch();
const dir="docs/testing/approach";
await mkdir(dir,{recursive:true});
try{
 const p=await b.newPage({reducedMotion:"reduce"});
 const root="http://localhost:8080/";
 p.setDefaultTimeout(20000);
 await p.goto(root+"en",{waitUntil:"networkidle"});
 await p.locator(".enterprise-intro a").click();
 await p.waitForURL("**/en/what-we-do/our-approach");
 for(const l of ["en","sw","fr"]){
 await p.goto(root+l+"/what-we-do/our-approach",{waitUntil:"networkidle"});
 const section=p.locator(".enterprise");
 await section.waitFor();
 assert.equal(await section.locator(".enterprise-model li").count(),4);
 await section.locator("img").evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 for(const width of [320,375,600,680,768,1024,1101,1280,1440,1920]){
  await p.setViewportSize({width,height:980});
  const errors=await section.evaluate(el=>{
   const rects=[...el.querySelectorAll(".enterprise-model strong,.enterprise-model li span,.enterprise-results figure")].map(x=>x.getBoundingClientRect());
   return [el.scrollWidth>el.clientWidth+1,rects.some((a,i)=>rects.slice(i+1).some(b=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1))];
  });
  assert.deepEqual(errors,[false,false],l+width+JSON.stringify(errors));
  if(l==="en"&&[375,1440].includes(width))await section.screenshot({path:dir+"/"+width+".jpg"});
 }
 await p.addScriptTag({path:createRequire(import.meta.url).resolve("axe-core/axe.min.js")});
 for(const dark of [true,false]){
 await p.evaluate(d=>document.documentElement.classList.toggle("dark",d),dark);
 const issues=await p.evaluate(async()=> (await window.axe.run(".enterprise",{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]}})).violations.map(v=>[v.id,v.nodes[0].failureSummary]));
 assert.deepEqual(issues,[]);
 }
 await section.locator(".enterprise-model li a").last().click();
 await p.waitForURL("**#step-4");
 console.log(l,"approach checks passed");
 }
}finally{await b.close()}
