import {chromium} from "playwright";
import {createRequire} from "node:module";
import {mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
const b=await chromium.launch(),root="http://localhost:3000/en",dir="docs/testing/partners/";
await mkdir(dir,{recursive:true});
try{
 const p=await b.newPage({viewport:{width:1440,height:950}});
 p.setDefaultTimeout(10000);
 const go=async(url)=>{const r=await p.goto(url,{waitUntil:"networkidle"});assert.equal(r.status(),200)};
 const check=async selector=>{
 await p.addScriptTag({path:createRequire(import.meta.url).resolve("axe-core/axe.min.js")});
 const violations=await p.evaluate(async s=>(await window.axe.run(s,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary]),selector);
 assert.deepEqual(violations,[]);
 };
 async function widths(selector){
 for(const width of [320,375,390,768,1024,1280,1366,1440,1920,2560,3840]){
 await p.setViewportSize({width,height:950});
 await p.waitForTimeout(130);
 assert.ok(await p.locator(selector).evaluate(e=>e.scrollWidth<=e.clientWidth+1),selector+width);
 if(width===375||width===1440)await p.locator(selector).screenshot({path:dir+(selector===".ally-show"?"home":"directory")+width+".jpg"});
 }}
 await go(root);
 const home=p.locator(".ally-show"),belt=home.locator(".ally-belt");
 await home.scrollIntoViewIfNeeded();
 await p.mouse.move(0,0);
 await p.waitForTimeout(800);
 assert.equal(await home.locator(".ally-group").count(),2);
 const speed=await belt.evaluate(e=>e.offsetWidth/2/parseFloat(getComputedStyle(e).animationDuration));
 assert.ok(Math.abs(speed-42)<.1,String(speed));
 const state=()=>belt.evaluate(e=>getComputedStyle(e).animationPlayState);
 await home.locator(".ally-window").hover();
 assert.equal(await state(),"paused");
 await home.locator("button").click();
 assert.equal(await state(),"paused");
 await home.locator("button").click();
 await p.mouse.move(0,0);
 assert.equal(await state(),"running");
 await p.locator(".ally-link").focus();await p.keyboard.press("Shift+Tab");
 assert.equal(await state(),"paused");await p.keyboard.press("Tab");
 const cycle=await belt.evaluate(e=>{
 const animation=e.getAnimations()[0];
 const half=e.getBoundingClientRect().width/2;
 animation.pause();
 animation.currentTime=Number(animation.effect.getTiming().duration)-1;
 const end=e.getBoundingClientRect().x;
 animation.currentTime=0;
 const start=e.getBoundingClientRect().x;
 animation.play();
 return Math.abs(start-end-half);
 });
 assert.ok(cycle<1);
 await widths(".ally-show");
 await check(".ally-show");
 await p.emulateMedia({reducedMotion:"reduce"});
 await p.locator(".ally-static").waitFor();
 assert.equal(await home.locator("img").count(),6);
 await go(root+"/what-we-do/partnerships");
 await widths(".ally-directory");
 await p.locator(".ally-directory").scrollIntoViewIfNeeded();
 await p.waitForFunction(()=>Array.from(document.querySelectorAll(".ally-directory img")).filter(i=>i.naturalWidth&&getComputedStyle(i).objectFit==="contain").length===6);
 await check(".ally-directory");
 await p.getByRole("button",{name:"Agriculture",exact:true}).click();
 assert.equal(await p.locator(".ally-card").count(),3);
 await p.evaluate(()=>document.documentElement.classList.add("dark"));
 await check(".ally-directory");
 await p.locator(".ally-invite a").first().click();
 await p.waitForSelector("select[name=category]");
 assert.equal(await p.locator("select[name=category]").inputValue(),"Partnership Opportunity");
 for(const lang of ["sw","fr"]){
 await go(root.slice(0,-2)+lang+"/what-we-do/partnerships");
 assert.equal(await p.locator(".ally-card").count(),6);
 }
 const touch=await b.newPage({hasTouch:true,viewport:{width:390,height:844}});
 await touch.goto(root,{waitUntil:"networkidle"});
 await touch.locator(".ally-window").tap();
 await touch.locator('.ally-belt[data-paused=true]').waitFor();
 await touch.locator(".ally-pause").tap();
 await touch.locator('.ally-belt[data-paused=false]').waitFor();
 await touch.close();
 const staticPage=await b.newPage({javaScriptEnabled:false});
 await staticPage.goto(root,{waitUntil:"networkidle"});
 assert.equal(await staticPage.locator(".ally-static img").count(),6);
 await staticPage.close();
 console.log("Partner checks passed, speed",speed);
}finally{await b.close()}
