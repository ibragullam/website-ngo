import {chromium} from "playwright";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {mkdir} from "node:fs/promises";
const dir="docs/testing/impact/";
await mkdir(dir,{recursive:true});
const browser=await chromium.launch();
try{
 const p=await browser.newPage({viewport:{width:1280,height:500}});
 const base="http://localhost:3000";
 const go=async path=>{assert.equal((await p.goto(base+path,{waitUntil:"networkidle"})).status(),200)};
 await go("/en");
 const section=p.locator(".glance"),digits=section.locator("strong [aria-hidden]");
 assert.equal(await section.locator("[data-stat=cost] .glance-label").textContent(),"Per Member");
 const final=["60,000","16","$140,000","TZS 2,000","6"];
 assert.deepEqual(await digits.allTextContents(),final);
 await section.scrollIntoViewIfNeeded();
 await p.waitForTimeout(650);
 assert.notDeepEqual(await digits.allTextContents(),final);
 await p.waitForTimeout(2000);
 assert.deepEqual(await digits.allTextContents(),final);
 await p.emulateMedia({reducedMotion:"reduce"});
 await go("/en");
 await p.addScriptTag({path:createRequire(import.meta.url).resolve("axe-core/axe.min.js")});
 for(const theme of ["light","dark"]){
 await p.evaluate(t=>document.documentElement.classList.toggle("dark",t==="dark"),theme);
 for(const width of [320,375,390,768,1024,1280,1366,1440,1920,2560,3840]){
  await p.setViewportSize({width,height:950});
  const result=await section.evaluate(e=>{
   const tiles=Array.from(e.querySelectorAll("li"));
   return [e.scrollWidth<=e.clientWidth,tiles.every(t=>t.clientHeight===tiles[0].clientHeight&&t.scrollWidth<=t.clientWidth+1),getComputedStyle(e.querySelector("ul")).gridTemplateColumns.split(" ").length];
  });
  assert.deepEqual(result.slice(0,2),[true,true],theme+width);
  if(width>=1280)assert.equal(result[2],5);
  if([375,1440].includes(width))await section.screenshot({path:dir+theme+width+".jpg"});
 }
 const issues=await p.evaluate(async()=> (await window.axe.run(".glance",{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]}})).violations.map(v=>[v.id,v.nodes[0].failureSummary]));
 assert.deepEqual(issues,[]);
 }
 await section.locator("a").click();await p.waitForURL("**/en/impact");await digits.first().waitFor();
 assert.deepEqual(await digits.allTextContents(),final);
 for(const path of ["/en/impact/statistics","/sw","/sw/impact","/fr/impact"]){
 await go(path);assert.deepEqual(await digits.allTextContents(),final);
 }
 const plain=await browser.newPage({javaScriptEnabled:false});
 await plain.goto(base+"/en");
 assert.deepEqual(await plain.locator(".glance strong [aria-hidden]").allTextContents(),final);
 console.log("Impact routes, animations, 11 widths, both themes, axe, no JS and reduced motion passed");
}finally{await browser.close()}
