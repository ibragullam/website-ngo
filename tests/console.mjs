import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
export async function auditConsole({base,staff,user,reviewer}){
 assert.equal(base,"http://localhost:3196");
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined});
 try{
 const auth=async token=>{
 const ctx=await browser.newContext({reducedMotion:"reduce"});
 if(token)await ctx.addCookies(token.split(/; */).filter(s=>s.includes("session-token")).map(s=>({name:s.split("=")[0],value:s.slice(s.indexOf("=")+1),url:base,httpOnly:true,sameSite:"Lax"})));
 return ctx.newPage()};
 for(const cookie of ["",user]){const p=await auth(cookie);await p.goto(base+"/admin/cms/studio");await p.waitForURL(/admin\/(login|unauthorized)/);await p.close()}
 const p=await auth(staff);
 p.setDefaultTimeout(12000);
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message.slice(0,120)));
 await mkdir(".private/testing/console",{recursive:true});
 for(const path of ["admin","admin/cms/library","admin/cms/studio","admin/cms/pages/new?kind=project","admin/cms/media"]){
 await p.goto(base+"/"+path);
 await p.locator("#staff-content h1").first().waitFor();
 for(const width of [390,1440]){
 await p.setViewportSize({width,height:910});
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(350);
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 if(overflow>1)console.log(path,await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>innerWidth).slice(0,6).map(x=>[x.nodeName,x.className,x.getBoundingClientRect().width])));assert.ok(overflow<=1,path+" overflow "+overflow+" @"+width);
 if(path==="admin"||path.endsWith("studio"))await p.screenshot({path:".private/testing/console/"+path.split("/").pop()+"-"+width+".jpg"});
 }}
 console.log("Console access and ten viewport checks passed");
 const click=async name=>p.getByRole("button",{name,exact:true}).first().click();
 const slug="console-test-"+Date.now();
 await p.goto(base+"/admin/cms/pages/new");
 await p.locator('[name=title]').fill("Console test page");
 await p.locator('[name=slug]').fill(slug);
 await p.locator('textarea[name=content]').fill("First version");
 await click("Open block editor");
 await click("Preview");
 await p.getByText("First version",{exact:true}).waitFor();
 await click("Create page");
 await p.waitForURL(/pages\/[0-9a-f-]{36}/);
 const edit=p.url();await p.goto(edit);
 assert.equal((await fetch(base+"/en/"+slug)).status,404);
 await p.locator('[name=title]').fill("Revised page");
 await p.locator('[name=status]').selectOption("PUBLISHED");
 await click("Save changes");
 await p.getByText("Page saved.").waitFor();
 const html=await (await fetch(base+"/en/"+slug)).text();assert.ok(html.includes("First version")&&html.includes("studio-section")&&!html.includes("NGO-BLOCKS"));
 await p.goto(edit);
 await p.getByText(/Revision history/).first().click();
 await p.locator("details details summary").first().click();
 await p.locator("input[name=revision]").first().check();
 await click("Restore selected content as draft");
 await p.waitForFunction(()=>document.querySelector("[name=title]")?.value==="Console test page");
 assert.equal((await fetch(base+"/en/"+slug)).status,404);
 await p.goto(edit);
 await p.locator("[name=status]").selectOption("REVIEW");await click("Save changes");await p.getByText("Awaiting review",{exact:true}).waitFor();
 assert.equal(await p.getByRole("button",{name:"Approve and publish"}).count(),0);
 const review=await auth(reviewer);await review.goto(edit);await review.getByRole("button",{name:"Approve and publish"}).click();
 await review.getByText("Awaiting review",{exact:true}).waitFor({state:"hidden"});assert.equal((await fetch(base+"/en/"+slug)).status,200);
 await p.goto(edit);
 await p.locator("[name=publishAt]").fill("2099-02-12T13:45");
 await p.locator("[name=status]").selectOption("REVIEW");await click("Save changes");await p.getByText("Awaiting review",{exact:true}).waitFor();
 await review.goto(edit);
 await review.getByRole("button",{name:"Approve and publish"}).click();
 await review.getByText("Awaiting review",{exact:true}).waitFor({state:"hidden"});
 await review.goto(edit);
 assert.equal(await review.locator("[name=publishAt]").inputValue(),"2099-02-12T13:45");
 assert.equal((await fetch(base+"/en/"+slug)).status,404);
 await p.goto(base+"/admin/cms/pages?q="+slug);await click("Delete");await p.locator("dialog[open] button[type=submit]").click();await p.getByText("No pages found.").waitFor();
 assert.equal((await fetch(base+"/en/"+slug)).status,404);
 await p.goto(base+"/admin/cms/library?view=trash&q="+slug);await click("Restore draft");await p.waitForURL(edit);assert.equal(await p.locator("[name=status]:visible").inputValue(),"DRAFT");
 console.log("Second-person approval, trash and restore passed");
 await p.goto(base+"/admin/cms/studio");
 await p.locator('details[open] input[type=checkbox]').first().check();
 await p.locator("summary").filter({hasText:"Hero"}).first().click();
 await p.locator(".studio-grid input:visible").first().fill("Private homepage QA");
 await click("Save private draft");
 await p.getByText("Draft saved privately.").waitFor();
 assert.ok(!(await (await fetch(base+"/en")).text()).includes("Private homepage QA"));
 await click("Publish website settings");
 await p.getByText("Published to the regular website.").waitFor();
 assert.ok((await (await fetch(base+"/en")).text()).includes("Private homepage QA"));
 await p.goto(base+"/admin/cms/media");
 await p.locator("summary").filter({hasText:"Documents"}).first().click();
 await p.locator("input[name=document]").setInputFiles({name:"guide.txt",mimeType:"text/plain",buffer:Buffer.from("Console resource QA")});
 await click("Upload privately");
 await p.getByText("Stored privately. Review before release.").waitFor();
 const doc=await p.getByRole("link",{name:"Download",exact:true}).first().getAttribute("href");
 assert.ok(doc.startsWith("/api/resources/"));
 assert.equal((await fetch(base+doc)).status,404);
 assert.equal((await p.request.get(base+doc)).status(),200);
 await p.locator("input[name=verified]").first().check();await click("Publish document");await p.getByRole("button",{name:"Withdraw"}).first().waitFor();
 assert.equal(await (await fetch(base+doc)).text(),"Console resource QA");
 await click("Withdraw");await p.getByRole("button",{name:"Publish document"}).first().waitFor();assert.equal((await fetch(base+doc)).status,404);
 console.log("Document private access, release and withdrawal passed");
 assert.deepEqual(errors,[]);
 console.log("Block preview, page draft isolation, publication, rollback and homepage publishing passed");
 }finally{await browser.close()}
}
