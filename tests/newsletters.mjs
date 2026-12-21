import {chromium} from "playwright";
import {readFileSync,mkdirSync} from "node:fs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const issues=JSON.parse(readFileSync("src/features/newsletters/issues.json","utf8"));
const base="http://localhost:8080";
const path="/en/media/newsletters";
const dir="docs/testing/newsletters";
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch();
try{
 const p=await browser.newPage();
 p.setDefaultTimeout(12000);
 const go=async url=>{const r=await p.goto(base+url,{waitUntil:"networkidle"});assert.equal(r.status(),200,url)};
 const check=async()=>{
 for(const width of [320,390,768,1024,1440]){
 await p.setViewportSize({width,height:960});
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url()+width);
 }
 await p.addScriptTag({path:createRequire(import.meta.url).resolve("axe-core/axe.min.js")});
 const violations=await p.evaluate(async()=> (await window.axe.run(".journal",{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]}})).violations.map(v=>[v.id,v.nodes[0].failureSummary]));
 assert.deepEqual(violations,[]);
 };
 await go(path);
 await p.locator(".journal-card").first().waitFor();
 assert.equal(await p.locator(".journal-card").count(),3);
 await check();
 await p.locator(".journal").screenshot({path:dir+"/archive.jpg"});
 for(const [index,issue] of issues.entries()){
 await go(path+"/"+issue.slug);
 assert.equal(await p.locator(".journal-page").count(),issue.pages.length);
 await check();
 const folder="/newsletters/"+issue.slug+"/";
 const download=await fetch(base+folder+"issue.pdf");
 assert.equal(download.status,200);
 assert.ok(Buffer.from(await download.arrayBuffer()).equals(readFileSync("public"+folder+"issue.pdf")));
 const sources=await p.locator(".journal img").evaluateAll(images=>images.map(i=>i.src));
 for(const src of new Set(sources))assert.equal((await fetch(src,{method:"HEAD"})).status,200,src);
 assert.ok(await p.locator(".journal-index a").evaluateAll(links=>links.every(a=>document.querySelector(a.hash))));
 if(!index){
 await p.locator('a[href="#page-9"]').click();
 await p.waitForURL("**/#page-9".replace("/#","#"));
 await p.locator("#page-10").scrollIntoViewIfNeeded();
 await p.locator("#page-10 img").evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
 assert.equal(await p.locator(".journal-sales tbody tr").count(),4);
 await p.locator("#page-10 .journal-photos a").first().click();
 const zoom=p.locator("dialog[open]");await zoom.waitFor();
 await p.keyboard.press("ArrowRight");assert.match(await zoom.innerText(),/2 \/ 3/);
 await p.keyboard.press("Escape");await zoom.waitFor({state:"hidden"});
 await p.locator("#page-10").screenshot({path:dir+"/article.jpg"});
 }
 console.log(issue.slug,issue.pages.length,"pages verified");
 }
 for(const lang of ["sw","fr"]){await go("/"+lang+"/media/newsletters");assert.equal(await p.locator(".journal-card").count(),3)}
 assert.equal((await fetch(base+path+"/missing-edition")).status,404);
 console.log("Archive, chapters, downloads, assets, accessibility, locales and layout passed");
}finally{await browser.close()}
