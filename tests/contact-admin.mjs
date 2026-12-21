import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
export async function auditContact({base,staff,user,id,org,sql,json}){
 assert.equal(base,"http://localhost:3196");
 const b=await chromium.launch();
 try{
 const auth=async token=>{
 const ctx=await b.newContext({reducedMotion:"reduce"});
 if(token)await ctx.addCookies(token.split(/; */).filter(s=>s.includes("session-token")).map(s=>({name:s.split("=")[0],value:s.slice(s.indexOf("=")+1),url:base,httpOnly:true,sameSite:"Lax"})));
 const p=await ctx.newPage();p.setDefaultTimeout(12000);return p};
 const admin=await auth(staff),guest=await auth("");
 const settings=base+"/admin/website/contact-settings",inbox=base+"/admin/contact-messages";
 for(const token of ["",user]){
  const p=await auth(token);
  for(const url of [settings,inbox]){await p.goto(url);await p.waitForURL(/admin\/(login|unauthorized)/)}
  await p.close();
 }
 await admin.goto(settings,{waitUntil:"networkidle"});
 await mkdir("docs/testing/contact",{recursive:true});
 await admin.screenshot({path:"docs/testing/contact/settings.jpg",fullPage:true});
 await admin.locator('[name=city]').fill("Test City");
 await admin.locator('[name=owner]').selectOption(id);
 await admin.locator('[name=notify]').check();
 await admin.getByRole("button",{name:"Preview",exact:true}).click();
 await admin.locator(".contact-preview-admin").getByText(/Test City/).waitFor();
 await admin.getByRole("button",{name:"Save Changes"}).click();
 await admin.getByText("Changes saved.",{exact:true}).waitFor();
 for(const sub of ["/en","/sw/contact","/en/contact"]){
  await guest.goto(base+sub,{waitUntil:"networkidle"});
  for(const scope of [".utility","footer",sub==="/en"?".reach-preview":".reach-cards"])
    assert.ok((await guest.locator(scope).first().innerText()).includes("Test City"),scope);
 }
 console.log("Settings propagation and signed-out / candidate restrictions passed");
 const data={name:"Test Visitor",email:"contact@example.invalid",category:"General Enquiry",message:"Test message for inbox review",website:"",phone:"",company:"",consent:"on",locale:"en"};
 const form=guest.locator(".reach-form");
 for(const key of ["name","email","message"])await form.locator("[name="+key+"]").fill(data[key]);
 await form.locator("[name=consent]").check();
 await form.locator("[type=submit]").click();
 await form.locator('[data-ok=true]').waitFor();
 assert.equal((await json("/api/contact","",data)).status,409);
 assert.equal((await json("/api/contact","",{...data,website:"bot"})).status,400);
 assert.equal((await json("/api/contact","",{...data,consent:""})).status,400);
 for(let i=0;i<3;i++)assert.equal((await json("/api/contact","",data)).status,409);
 assert.equal((await json("/api/contact","",data)).status,429);
 assert.equal((await sql('SELECT count(*)::int AS n FROM "Notification" WHERE "organizationId"=$1 AND "userId"=$2',[org,id])).rows[0].n,1);
 await admin.goto(inbox+"?q=visitor",{waitUntil:"networkidle"});
 await admin.screenshot({path:"docs/testing/contact/inbox.jpg",fullPage:true});
 await admin.locator(".contact-row").first().click();
 await admin.getByText(data.message).waitFor();
 assert.equal(await admin.locator('[name=owner]').inputValue(),id);
 await admin.locator('[name=status]').selectOption("Resolved");
 await admin.locator('[name=note]').fill("Reviewed in test");
 await admin.getByRole("button",{name:"Update message"}).click();
 await admin.getByText("Message updated.").waitFor();
 await admin.reload();
 await admin.getByText(/Reviewed in test/).waitFor();
 assert.equal(await admin.locator('[name=status]').inputValue(),"Resolved");
 await guest.goto(base+"/en/contact",{waitUntil:"networkidle"});
 assert.ok(!(await guest.content()).includes(data.message));
 await admin.goto(settings,{waitUntil:"networkidle"});
 await admin.locator("[name=form]").uncheck();
 await admin.locator("[name=home]").uncheck();
 await admin.getByRole("button",{name:"Save Changes"}).click();
 await admin.getByText("Changes saved.",{exact:true}).waitFor();
 assert.equal((await json("/api/contact","",data)).status,403);
 await guest.goto(base+"/en",{waitUntil:"networkidle"});assert.equal(await guest.locator(".reach-preview").count(),0);
 console.log("Private submission, duplicate, spam, consent, rate, routing, internal notification, search and resolution passed");
 }finally{await b.close()}
}
