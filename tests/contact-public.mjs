import {chromium} from "playwright";
import {createRequire} from "node:module";
import {mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
const browser=await chromium.launch();
const base="http://localhost:3000";
const dir="docs/testing/contact";
await mkdir(dir,{recursive:true});
const issues=[];
try{
 for(const [locale,width,scheme] of [["en",1440,"light"],["sw",390,"dark"],["fr",768,"light"],["en",320,"light"],["en",1024,"dark"],["sw",3840,"light"]]){
  const p=await browser.newPage({viewport:{width,height:940},colorScheme:scheme,reducedMotion:"reduce"});
  p.on("pageerror",e=>issues.push(e.name));
  p.on("request",r=>{if(r.url().includes("google.com"))issues.push("unrequested map")});
  await p.goto(base+"/"+locale+"/contact",{waitUntil:"networkidle"});
  if(width<2000)await p.screenshot({path:dir+"/"+locale+"-"+width+".jpg",quality:88,fullPage:true});
  for(const scope of [".utility",".reach-cards","footer"]){
   await p.locator(scope+' a[href="tel:+255743720805"]').first().waitFor({state:"attached"});
   assert.ok(await p.locator(scope+' a[href="mailto:info@handinhandea.or.tz"]').count());
   assert.ok(await p.locator(scope+' a[href="https://maps.app.goo.gl/jSLDfdvdqPzLdkAJA"]').count());
  }
  assert.equal(await p.locator('.reach iframe').count(),0);
  assert.equal(await p.locator("footer a[href='/staff-hub']").count(),1);
  if(width===390){await p.locator(".site-menu-toggle").click();await p.locator(".reach-mobile a[href^=tel]").waitFor();await p.keyboard.press("Escape")}
  await p.locator(".reach-form [type=submit]").press("Enter");
  assert.equal(await p.locator(".reach-form [aria-invalid=true]").count(),4);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"contact overflow "+width);
  assert.ok(await p.locator('script[type="application/ld+json"]').evaluateAll(els=>els.some(el=>JSON.parse(el.textContent).mainEntity?.address?.addressLocality==="Arusha")));
  await p.addScriptTag({path:createRequire(import.meta.url).resolve("axe-core/axe.min.js")});
  const fails=await p.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary.slice(0,120)]));
  if(fails.length)issues.push([width,fails]);
  await p.goto(base+"/"+locale,{waitUntil:"networkidle"});
  assert.ok(await p.locator('.reach-preview a[href="tel:+255743720805"]').isVisible());
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"home overflow "+width);
  if(width===1440)await p.locator(".reach-preview").screenshot({path:dir+"/homepage.jpg"});
  await p.close();
  console.log(locale,width,JSON.stringify(fails));
 }
 assert.equal((await fetch("http://127.0.0.1:3010/api/contact",{method:"POST"})).status,403);
 assert.deepEqual(issues,[]);
}finally{await browser.close()}
