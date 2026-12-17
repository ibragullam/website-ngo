import {chromium} from "playwright";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import bcrypt from "bcryptjs";
import {mkdir} from "node:fs/promises";

export async function auditStaff({base,staff,user,org,login,call,sql,appId,password}){
 assert.equal(base,"http://localhost:3196");
 await mkdir("docs/testing/staff",{recursive:true});
 const b=await chromium.launch();
 const hash=await bcrypt.hash(password,10);
 const pages=[];
 async function provision(name,keys,grant){
   const uid=randomUUID(),role=randomUUID(),identifier=uid+"@example.invalid";
   await sql('INSERT INTO "User" (id,email,name,"passwordHash","updatedAt") VALUES ($1,$2,$3,$4,now())',[uid,identifier,name,hash]);
   await sql('INSERT INTO "Role" (id,"organizationId",name,"updatedAt") VALUES ($1,$2,$3,now())',[role,org,name]);
   await sql('INSERT INTO "UserRole" ("userId","roleId") VALUES ($1,$2)',[uid,role]);
   for(const key of keys)await sql('INSERT INTO "RolePermission" ("roleId","permissionId") SELECT $1,id FROM "Permission" WHERE key=$2',[role,key]);
   if(grant)await sql('INSERT INTO "CmsSetting" (id,"organizationId",key,value,"updatedAt") VALUES (gen_random_uuid(),$1,$2,$3::jsonb,now())',[org,"proc-role:"+uid,JSON.stringify(grant)]);
   return {cookie:await login("credentials",{identifier}),identifier};
 }
 async function open(cookie){
   const ctx=await b.newContext({reducedMotion:"reduce"});
   if(cookie)await ctx.addCookies(cookie.split(/; */).filter(s=>s.includes("session-token")).map(s=>({name:s.split("=")[0],value:s.slice(s.indexOf("=")+1),url:base,httpOnly:true,sameSite:"Lax"})));
   const p=await ctx.newPage();p.setDefaultTimeout(10000);pages.push(p);
   return p;
 }
 async function destination(p,path,end){
   await p.goto(base+path);
   await p.waitForURL(url=>url.pathname===end);
 }
 try{
   const web=await provision("Website administrator",["cms:read","cms:manage","cms:settings"]);
   const editor=await provision("Content editor",["cms:read","cms:manage"]);
   const hr=await provision("Recruitment officer",["recruitment:read","recruitment:manage"]);
   const buyer=await provision("Buyer",["cms:read"],"Procurement Officer");
   const audit=await provision("Audit",["cms:read"],"Auditor");
   const mixed=await provision("Mixed staff",["cms:read","recruitment:read"],"Procurement Reviewer");
   for(const [token,target,end] of [[staff,"dashboard"],[web.cookie,"website"],[editor.cookie,"content","cms/library"],[hr.cookie,"recruitment"],[buyer.cookie,"procurement","cms/procurement"],[audit.cookie,"procurement","cms/procurement"],[mixed.cookie,"dashboard"]]){
     const response=await call("/staff-hub?callbackUrl=https://example.invalid",token);
     assert.equal(response.headers.get("location"),"/admin/"+target);
     const page=await open(token);
     await destination(page,"/admin","/admin/"+(end||target));
     await page.locator("#staff-content h1").first().waitFor();
     await page.close();
   }
   console.log("Seven role-specific staff and admin entry routes passed");
   for(const cookie of [editor.cookie,web.cookie,buyer.cookie,audit.cookie,user]){
     for(const url of ["/api/admin/applications","/api/admin/applications/export","/admin/recruitment/applications/"+appId+"/resume"]){
       const res=await call(url,cookie);assert.ok([401,403].includes(res.status),url+" status "+res.status);
     }
   }
   const limited=await open(hr.cookie);
   await destination(limited,"/admin/settings","/admin/unauthorized");
   await destination(limited,"/admin/cms/settings","/admin/unauthorized");
   const read=await open(audit.cookie);
   await destination(read,"/admin/cms/procurement?view=new","/admin/unauthorized");
   await destination(read,"/admin/cms/procurement?view=settings","/admin/unauthorized");
   await destination(read,"/admin/cms/pages/new","/admin/unauthorized");
   const content=await open(editor.cookie);
   await destination(content,"/admin/users","/admin/unauthorized");
   await destination(content,"/admin/recruitment/applications","/admin/unauthorized");
   await destination(content,"/admin/procurement","/admin/unauthorized");
   const form=await open("");
   await destination(form,"/staff-hub","/admin/login");
   await form.goto(base+"/admin/login?callbackUrl=https://example.invalid");
   assert.equal(await form.locator("[name=callbackUrl]").inputValue(),"/admin");
   await form.locator("[name=identifier]").fill(hr.identifier);await form.locator("[name=password]").fill(password);
   await form.getByRole("button",{name:"Sign in",exact:true}).click();
   await form.waitForURL(base+"/admin/recruitment");
   await form.locator("#staff-content h1").first().waitFor();
   await form.getByRole("button",{name:"Command search"}).focus();await form.waitForLoadState("networkidle");
   await form.keyboard.press("Control+k");await form.locator(".command-dialog[open]").waitFor();
   assert.equal(await form.locator(".command-dialog a[href*='/cms/']").count(),0);
   console.log("Staff login, safe callback, read-only and confidential route restrictions passed");
   await form.keyboard.press("Escape");
   await form.locator(".staff-profile summary").click();
   await form.getByRole("button",{name:"Sign out"}).click();
   await form.waitForURL(base+"/admin/login");
   await destination(form,"/admin/health","/admin/login");
   const webOnly=await open(web.cookie);
   await destination(webOnly,"/admin/health","/admin/unauthorized");
   const p=await open(staff);
   await destination(limited,"/admin/health","/admin/unauthorized");
   await destination(p,"/admin/health","/admin/health");
   await p.getByRole("heading",{name:"System health"}).waitFor();
   await p.getByText("Pending migrations",{exact:true}).waitFor();
   for(const [path,end] of [["users","cms/users"],["settings","cms/settings"],["dashboard"],["recruitment"],["procurement/reports"],["engagement"],["seo"],["website"]]){
     await destination(p,"/admin/"+path,"/admin/"+(end||path));
     await p.locator("#staff-content h1").first().waitFor();
     const rail=p.locator(".workspace-rail");
     assert.equal(await rail.locator("a[href='/admin/cms/procurement']").count(),1);
     assert.equal(await rail.locator("a[href='/admin/recruitment']").count(),1);
     for(const theme of ["light","dark"]){
       await p.evaluate(m=>document.documentElement.classList.toggle("dark",m==="dark"),theme);
       for(const width of [320,390,768,1440]){
         await p.setViewportSize({width,height:930});await p.evaluate(()=>document.fonts.ready);
         const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
         assert.ok(overflow<=1,path+" "+width+" overflow "+overflow);
         if(["dashboard","website","recruitment"].includes(path)&&[390,1440].includes(width))await p.screenshot({path:"docs/testing/staff/"+path+width+theme+".jpg"});
       }
     }
   }
   console.log("64 staff layout checks, cross-module navigation and compatibility links passed");
 }finally{await b.close()}
}
