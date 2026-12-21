import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {projects} from "../src/lib/project-directory.ts";

import {createRequire} from "node:module";
const base="http://localhost:8080";
const browser=await chromium.launch();
try{
 const p=await browser.newPage({reducedMotion:"reduce"});
 const go=async path=>{const response=await p.goto(base+path,{waitUntil:"networkidle"});assert.equal(response.status(),200)};
 await go("/en");
 const previews=p.locator('.home-collection a[href*="/projects#"],.home-collection a[href="/en/projects/new-gunvor"],.home-collection a[href="/en/projects/inua-hilt-iv"]');
 assert.equal(await previews.count(),3);
 await previews.first().click();
 await p.waitForURL("**/projects/new-gunvor");
 await p.locator(".gunvor-profile strong").nth(2).waitFor();
 assert.deepEqual(await p.locator(".gunvor-profile strong").allTextContents(),["19,500","13,650","23,400"]);
 await go("/en/projects");
 const list=p.locator(".ngo-projects");
 await list.waitFor();
 await p.locator(".portfolio-cover img").evaluate(img=>img.decode());
 const photos=list.locator("img");
 assert.equal(await photos.count(),9);
 for(const img of await photos.all()){
  await img.scrollIntoViewIfNeeded();
  await img.evaluate(node=>node.decode());
 }
 assert.equal(await photos.evaluateAll(nodes=>new Set(nodes.map(n=>n.currentSrc)).size),9);
 await p.addScriptTag({path:createRequire(import.meta.url).resolve("axe-core/axe.min.js")});
 for(const dark of [true,false]){
  await p.evaluate(active=>document.documentElement.classList.toggle("dark",active),dark);
  const issues=await p.evaluate(async()=> (await window.axe.run(".portfolio-cover,.portfolio-heading,.ngo-projects,.portfolio-credit",{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]}})).violations.map(v=>[v.id,v.nodes[0].failureSummary]));
  assert.deepEqual(issues,[]);
 }
 assert.deepEqual(await list.locator("h2").allTextContents(),projects.map(r=>r.title));
 const links=await list.locator("a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href")));
 await mkdir("docs/testing/projects",{recursive:true});
 for(const width of [320,375,768,1024,1440,1920,3840]){
  await p.setViewportSize({width,height:900});
  assert.ok(await list.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&[...e.children].every(n=>n.scrollWidth<=n.clientWidth+1)),String(width));
  assert.equal(await list.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length),width<=640?1:width<=980?2:3);
  if(width===1440||width===375){await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(450);await p.screenshot({path:"docs/testing/projects/preview-"+width+".jpg"});}
  if(width===1440||width===375)await list.screenshot({path:"docs/testing/projects/directory-"+width+".jpg"});
 }
 await p.setViewportSize({width:1280,height:900});
 for(const [i,link] of links.entries()){
  await go(link);
  if(i===1){
   await p.locator(".gunvor-profile strong").nth(2).waitFor();
   assert.deepEqual(await p.locator(".gunvor-profile strong").allTextContents(),["12,500","8,750","11,376"]);
   assert.match(await p.locator(".gunvor-profile").innerText(),/Manyara[\s\S]*31 December 2026[\s\S]*80%/);
  }
  if(projects[i].id==="ftf"){
   const profile=p.locator(".gunvor-profile");
   assert.deepEqual(await profile.locator("strong").allTextContents(),["2,700","1,890","2,475"]);
   const text=await profile.innerText();
   for(const phrase of ["Meatu District","Maswa Game Reserve","December 2024","November 2027","36 months","80%","Friedkin Conservation Fund","MWIBA Holdings Limited","TUI Care Foundation","Jobs to support"])assert.ok(text.includes(phrase),phrase);
   for(const width of [320,768,1440]){
    await p.setViewportSize({width,height:900});
    assert.ok(await profile.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
  }
  if(projects[i].path)await p.locator(".gunvor-profile .site-button").click();
  assert.equal(await p.locator('select[name="category"]').inputValue(),"Programs & Projects");
  assert.ok((await p.locator('textarea[name="message"]').inputValue()).includes(projects[i].title));
 }
 for(const l of ["sw","fr"]){
  await go("/"+l+"/projects/ftf");assert.equal(await p.locator(".gunvor-profile li").count(),3);
  await go("/"+l+"/projects/inua-hilt-iv");assert.equal(await p.locator(".gunvor-profile li").count(),3);
  await go("/"+l+"/projects/new-gunvor");assert.equal(await p.locator(".gunvor-profile li").count(),3);
  await go("/"+l+"/projects");
  assert.equal(await list.locator("li").count(),9);
 }
 await go("/en/contact?subject=partnership");
 assert.equal(await p.locator('select[name="category"]').inputValue(),"Partnership Opportunity");
 console.log("All nine project enquiries, three languages, homepage, seven widths and partnership form passed.");
}finally{await browser.close()}
