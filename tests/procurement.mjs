import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
export async function auditProcurement({base,staff,reviewer,user,limited}){
 assert.equal(base,"http://localhost:3196");
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined});
 try{
 const auth=async token=>{
 const ctx=await browser.newContext({reducedMotion:"reduce"});
 await ctx.addCookies(token.split(/; */).filter(s=>s.includes("session-token")).map(s=>({name:s.split("=")[0],value:s.slice(s.indexOf("=")+1),url:base,httpOnly:true,sameSite:"Lax"})));
 const page=await ctx.newPage();page.setDefaultTimeout(10000);page.on("pageerror",e=>console.log("browser",e.message.slice(0,100)));return page};
 const manage=base+"/admin/cms/procurement",board=base+"/en/work-with-us/procurement";
 const candidate=await auth(user);await candidate.goto(manage);await candidate.waitForURL(/admin\/(login|unauthorized)/);
 const recruiter=await auth(limited);await recruiter.goto(manage);await recruiter.waitForURL(/admin\/unauthorized/);
 const p=await auth(staff),second=await auth(reviewer);
 const slug="rfq-"+Date.now(),url=board+"/"+slug;
 await mkdir(".private/testing/procurement",{recursive:true});
 async function layout(page,name){
 for(const width of [320,390,768,1440,3840]){
 await page.setViewportSize({width,height:950});
 await page.evaluate(()=>document.fonts.ready);
 if(width===1440||width===390)await page.screenshot({path:".private/testing/procurement/"+name+width+".jpg"});
 const diff=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert.ok(diff<=1,name+" overflow "+width+" by "+diff)
 }
 await page.setViewportSize({width:1440,height:960});
 }
 await p.goto(manage);await p.locator(".pc-admin h1").first().waitFor();await layout(p,"admin");
 await p.goto(manage+"?view=new");await p.locator("input[name=title]").waitFor();await layout(p,"editor");
 await p.locator("select[name=category]").selectOption("RFQ");
 const fill=(name,v)=>p.locator("[name="+name+"]").fill(v);
 const dt=offset=>new Date(Date.now()+10800000+offset*86400000).toISOString().slice(0,16);
 for(const [k,v] of Object.entries({title:"QA supplier request",ref:"TEST-"+Date.now(),slug,summary:"Isolated procurement regression",content:"**Scope** and requirements",publish:dt(-2),open:dt(-1),close:dt(8)}))await fill(k,v);
 const click=async(page,name,op)=>{
 await page.getByRole("button",{name,exact:true}).first().click();
 try{await page.waitForURL("**saved="+op)}catch(e){console.log((await page.locator("body").innerText()).slice(-550));throw e}
 };
 await p.locator("input[name=title]").focus();await p.locator("input[name=ref]").focus();await p.reload();await p.getByRole("button",{name:"Recover form"}).click();assert.equal(await p.locator("input[name=title]").inputValue(),"QA supplier request");
 await click(p,"Save draft","save");
 const edit=p.url().split("&saved")[0];
 assert.equal((await fetch(url)).status,404);
 await p.goto(edit);await click(p,"Submit for review","submit");
 await p.goto(edit);assert.equal(await p.getByText("Complete review",{exact:true}).count(),0);
 await second.goto(edit);await click(second,"Complete review","review");
 await second.goto(edit);await click(second,"Approve","approve");
 assert.equal((await fetch(url)).status,404);
 await p.goto(edit);await click(p,"Publish","publish");
 const r=await fetch(url);assert.equal(r.status,200);assert.ok((await r.text()).includes("QA supplier request"));
 await p.goto(edit);await fill("note","QA extended by five days");await fill("deadline",dt(13));await click(p,"Extend deadline","extend");
 assert.ok((await (await fetch(url)).text()).includes("QA extended by five days"));
 await p.goto(board);await p.locator(".pc-card").first().waitFor();await p.getByRole("searchbox").fill(slug);await p.getByText("0 notices").waitFor();
 await p.goto(edit);await fill("note","QA cancellation");await click(p,"Cancel notice","cancel");
 assert.ok((await (await fetch(url)).text()).includes("QA cancellation"));
 await p.goto(edit);await fill("note","QA withdrawal");await click(p,"Unpublish","withdraw");assert.equal((await fetch(url)).status,404);
 console.log("Procurement: access, editor, layouts, approval, publication, filtering, extension, cancellation, withdrawal passed.");
 }finally{await browser.close()}
}
