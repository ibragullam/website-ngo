import {chromium} from "playwright";
import assert from "node:assert/strict";
export async function auditPartners({base,staff,user}){
 assert.equal(base,"http://localhost:3196");
 const b=await chromium.launch();
 try{
 const auth=async token=>{
 const ctx=await b.newContext({reducedMotion:"reduce"});
 if(token)await ctx.addCookies(token.split(/; */).filter(s=>s.includes("session-token")).map(s=>({name:s.split("=")[0],value:s.slice(s.indexOf("=")+1),url:base,httpOnly:true,sameSite:"Lax"})));
 const p=await ctx.newPage();p.setDefaultTimeout(12000);return p};
 const admin=await auth(staff),guest=await auth("");

 const url=base+"/admin/content/partners";
 await guest.goto(url);await guest.waitForURL(/admin\/login/);
 const restricted=await auth(user);await restricted.goto(url);await restricted.waitForURL(/admin\/(login|unauthorized)/);
 const visit=async path=>{await admin.goto(url+path,{waitUntil:"networkidle"});await admin.locator("form.ally-admin").waitFor()};
 const save=async (op,msg)=>{
 await admin.locator('form.ally-admin button[value="'+op+'"]').click();
 await admin.locator('form.ally-admin [role=status]').filter({hasText:msg}).waitFor();
 };
 const count=async n=>{await guest.goto(base+"/en/what-we-do/partnerships",{waitUntil:"networkidle"});assert.equal(await guest.locator(".ally-card").count(),n)};
 await visit("?edit=new");
 const field=k=>admin.locator('form.ally-admin [name="'+k+'"]');
 for(const [k,v] of Object.entries({name:"Seed Co",alt:"Test NGO",category:"Agriculture",id:"test-ngo"}))await field(k).fill(v);
 await field("logo").selectOption({index:1});
 await save("Draft","unique");
 await field("name").fill("Test NGO");
 await save("Draft","Draft saved");await count(6);
 await visit("?edit=test-ngo");await save("Publish","Published");await count(7);
 await field("name").fill("New title");await save("Draft","Draft saved");await count(7);
 assert.ok((await guest.locator(".ally-card h3").allTextContents()).includes("Test NGO"));
 await save("Unpublish","Unpublished");await count(6);
 await save("Archive","Archived");
 await visit("/settings");
 await field("heading").fill("QA collaboration");
 await save("Draft","Draft saved");
 await guest.goto(base+"/en",{waitUntil:"networkidle"});assert.equal(await guest.locator(".ally-heading h2").textContent(),"Stronger Through Collaboration");
 await save("Publish","Published");
 await guest.goto(base+"/en",{waitUntil:"networkidle"});assert.equal(await guest.locator(".ally-heading h2").textContent(),"QA collaboration");
 await field("enabled").uncheck();
 await save("Draft","Draft saved");assert.equal(await field("enabled").isChecked(),false);await save("Publish","Published");
 await guest.goto(base+"/en",{waitUntil:"networkidle"});assert.equal(await guest.locator(".ally-show").count(),0);
 await admin.goto(base+"/admin/cms/studio?lang=en",{waitUntil:"networkidle"});
 await admin.locator("details").filter({has:admin.locator("form.ally-admin")}).locator("summary").first().click();
 assert.equal(await field("enabled").isChecked(),false);
 await field("enabled").check();
 await field("layout").selectOption("Grid");
 await field("selected").filter({visible:true}).first().check();
 await admin.locator("form.ally-admin button").filter({hasText:"Mobile"}).click();
 const preview=admin.locator("form.ally-admin .ally-static img");
 assert.equal(await preview.count(),1);
 const featured=await preview.getAttribute("alt");
 await save("Publish","Published");
 await guest.goto(base+"/en",{waitUntil:"networkidle"});
 assert.deepEqual(await guest.locator(".ally-static img").evaluateAll(images=>images.map(img=>img.alt)),[featured]);
 await count(6);
 console.log("Partner editor and Website Studio checks passed");
 }finally{await b.close()}
}
