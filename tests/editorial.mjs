import {chromium} from "playwright";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {entries} from "../src/lib/navigation.ts";
const require=createRequire(import.meta.url);
const base=process.env.PROC_DEMO||"http://127.0.0.1:3010";
const dir="docs/testing/editorial";
await mkdir(dir,{recursive:true});
const browser=await chromium.launch();
const report={checks:0,errors:[],overflow:[],violations:[],audits:0,interactions:[]};
const sizes=[[320,568],[375,667],[390,844],[430,932],[768,1024],[820,1180],[1024,768],[1280,800],[1366,768],[1440,900],[1920,1080],[2560,1440],[3840,2160]];
try{
const xml=await (await fetch(base+"/sitemap.xml")).text();
assert.ok(!xml.includes("<loc>"));
assert.equal((await fetch(base+"/demo-assets/0.webp")).status,200);
for(const scheme of ["light","dark"]){
 const p=await browser.newPage({colorScheme:scheme,reducedMotion:"reduce"});
 p.setDefaultTimeout(10000);
 p.on("pageerror",e=>report.errors.push(e.message.slice(0,150)));
 for(const {path} of entries){
  if(path==="staff-hub")continue;
  const target=base+"/en"+(path?"/"+path:"");
  const res=await p.goto(target,{waitUntil:"load"});
  assert.equal(res.status(),200,path);
  assert.match(res.headers()["x-robots-tag"]||"",/noindex/);
  await p.locator("#main-content").waitFor();
  await p.locator(".demo-flag").waitFor();
  await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    const w=await p.evaluate(()=>document.documentElement.scrollWidth);
    if(w>width+1)report.overflow.push([path,scheme,width,w]);
    report.checks++;
    if([390,768,1280,1440].includes(width)&&["","projects","media/photo-gallery","who-we-are","impact","contact","media/publications","work-with-us/careers"].includes(path)){
      if(path==="")await p.locator(".cover img").evaluate(img=>img.decode());
      await p.screenshot({path:dir+"/"+(path.replaceAll("/","-")||"home")+"-"+width+"-"+scheme+".jpg",quality:86,animations:"disabled"});
    }
    if(width===1440){
      await p.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
      const result=await p.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target.join(" "),n.failureSummary.slice(0,165)])]));
      report.audits++;
      if(result.length)report.violations.push([path,scheme,result]);
    }
  }
  if(!path){
    await p.locator(".cover-controls button").last().click();
    await p.locator(".cover h1").filter({hasText:"Local enterprise"}).waitFor();
    await p.locator(".regions button").last().click();
    assert.equal(await p.locator(".field-map h3").textContent(),"Singida");
    report.interactions.push("slider and map");
  }
  if(path==="projects"){
    const lib=p.locator(".library").last();
    await lib.locator(".ed-pager button").last().click();
    assert.equal(await lib.locator(".ed-item").count(),2);
    await lib.locator('select[aria-label="Status"]').selectOption("Completed");
    assert.equal(await lib.locator(".ed-item").count(),3);
    await lib.locator('select[aria-label="Region"]').selectOption("Dodoma");
    assert.equal(await lib.locator(".ed-item").count(),1);
    await lib.locator("input").fill("resilience");
    await lib.locator(".ed-item").first().click();
    await lib.locator("dialog[open]").waitFor();
    await p.keyboard.press("Escape");
    report.interactions.push("project filters, search, pagination and detail");
  }
  if(path==="media/photo-gallery"){
    const lib=p.locator(".library").last();
    await lib.locator("select").selectOption("Video");
    assert.equal(await lib.locator(".ed-item").count(),4);
    await lib.locator(".ed-item").first().click();
    await lib.locator("dialog[open] img").waitFor();
    await p.keyboard.press("Escape");
    report.interactions.push("gallery lightbox");
  }
  if(path==="media/publications"){
    const lib=p.locator(".library").last();
    await lib.locator('select[aria-label="Year"]').selectOption("2021");
    assert.equal(await lib.locator(".ed-item").count(),1);
    report.interactions.push("year filter");
  }
  if(path==="contact"){
    await p.locator(".contact-draft input").fill("Example");
    await p.locator(".contact-draft textarea").fill("Local check");
    await p.locator(".contact-draft button").click();
    await p.locator(".contact-draft strong").waitFor();
    assert.equal(await p.locator(".contact-draft a").count(),0);
    report.interactions.push("local draft");
  }
  if(path.startsWith("work-with-us"))assert.equal(await p.locator(".library form,.library a[href*=apply]").count(),0);
  console.log(scheme,path,report.checks,report.violations.length);
 }
 await p.close();
}
}finally{await browser.close();await writeFile(dir+"/results.json",JSON.stringify(report,null,2))}
assert.equal(report.errors.length+report.overflow.length+report.violations.length,0);
