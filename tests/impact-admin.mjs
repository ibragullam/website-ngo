import {chromium} from "playwright";
import assert from "node:assert/strict";
export async function auditImpact({base,staff,user}){
 assert.equal(base,"http://localhost:3196");
 const b=await chromium.launch();
 try{
 const auth=async token=>{
 const ctx=await b.newContext({reducedMotion:"reduce"});
 if(token)await ctx.addCookies(token.split(/; */).filter(s=>s.includes("session-token")).map(s=>({name:s.split("=")[0],value:s.slice(s.indexOf("=")+1),url:base,httpOnly:true,sameSite:"Lax"})));
 const p=await ctx.newPage();p.setDefaultTimeout(12000);return p};
 const admin=await auth(staff),guest=await auth("");

 const url=base+"/admin/content/impact-statistics";
 await guest.goto(url);await guest.waitForURL(/admin\/login/);
 const restricted=await auth(user);await restricted.goto(url);await restricted.waitForURL(/admin\/(login|unauthorized)/);

 await admin.goto(url,{waitUntil:"networkidle"});
 const cost=admin.locator("details").filter({hasText:"Per Member"}).last();
 await cost.locator("summary").click();
 const action=async (op,status)=>{
 await cost.locator('button[value="'+op+'"]').click();
 await cost.locator('[role=status]').filter({hasText:status}).waitFor();
 };
 await cost.locator("[name=currency]").selectOption({value:""});
 await action("Publish","Confirm");
 await cost.locator("[name=currency]").selectOption("TZS");
 await cost.locator("[name=basis]").selectOption("Budgeted");
 await cost.locator("[name=sw]").fill("Gharama QA");
 await action("Draft","Draft saved");
 const visit=async path=>{await guest.goto(base+path,{waitUntil:"networkidle"})};
 const item=guest.locator('[data-stat=cost]');
 await visit("/en/impact");assert.match(await item.innerText(),/Joining fee/i);
 await action("Publish","Published");
 await visit("/en");assert.equal(await item.count(),1);
 for(const width of [320,375,768,1024,1280,1440,3840]){
 await guest.setViewportSize({width,height:900});
 const columns=await guest.locator(".glance ul").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length);
 if(width>=1280)assert.equal(columns,5);
 assert.ok(await guest.locator(".glance li").evaluateAll(a=>a.every(i=>i.scrollWidth<=i.clientWidth+1&&i.clientHeight===a[0].clientHeight)));
 }
 await visit("/sw/impact");assert.match(await item.innerText(),/Gharama QA/);
 await cost.locator("[name=home]").uncheck();
 await action("Draft","Draft saved");await action("Publish","Published");
 await visit("/en");assert.equal(await item.count(),0);
 await visit("/en/impact");assert.equal(await item.count(),1);
 await action("Unpublish","Unpublished");
 await visit("/en/impact");assert.equal(await item.count(),0);
 await admin.goto(base+"/admin/cms/studio",{waitUntil:"networkidle"});
 const studio=admin.locator("details").filter({hasText:"Publish layout"}).last();
 await studio.locator("summary").click();
 await studio.locator("[name=enabled]").uncheck();
 await studio.getByText("Publish layout").click();await studio.locator("[role=status]").filter({hasText:"Published"}).waitFor();
 await visit("/en");assert.equal(await guest.locator(".glance").count(),0);
 await visit("/en/impact");assert.equal(await guest.locator(".glance li").count(),4);
 console.log("Impact staff permissions, validation, publication, five columns, translations, homepage visibility and studio passed");
 }finally{await b.close()}
}
