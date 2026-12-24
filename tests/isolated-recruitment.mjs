import assert from "node:assert/strict";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import {cpSync,mkdirSync,readdirSync} from "node:fs";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import pg from "pg";
import bcrypt from "bcryptjs";

// Explicitly restricted to a disposable loopback cluster. No dotenv or live credentials.
const url = new URL(process.env.QA_DATABASE_URL);
assert.equal(url.host, "127.0.0.1:55486");
assert.equal(url.username, "ngoqa");
assert.equal(url.pathname, "/postgres");
assert.equal(url.search, "");
const db = new pg.Client({ connectionString: url.href });
await db.connect();
await db.query("SET TIME ZONE 'UTC'");
const sql = (text, args) => db.query(text, args);
const id = randomUUID();
const org = randomUUID();
const role = randomUUID();
const email = id + "@example.invalid";
const candidate = org + "@example.invalid";
const password = randomBytes(24).toString("hex");
const secret = randomBytes(32).toString("hex");
const base = "http://localhost:3196";
let sent = 0, transcript = '', failNext=false;
const smtp = createServer(socket => {
  socket.write("220 localhost ready\r\n");
  let pending = "", data = false;
  socket.on("data", chunk => {
    transcript += chunk;
    pending += chunk;
    while (pending.includes("\r\n")) {
      const line = pending.slice(0, pending.indexOf("\r\n"));
      pending = pending.slice(line.length + 2);
      if (data && line !== ".") continue;
      if (data) { sent++; data = false; }
      if (line === "DATA" && failNext) { failNext=false; socket.write("451 test outage\r\n");continue; }
      if (line === "DATA") data = true;
      if (line === "QUIT") return socket.end("221 bye\r\n");
      socket.write(data ? "354 send\r\n" : "250 OK\r\n");
    }
  });
});
await new Promise(resolve => smtp.listen(0, "127.0.0.1", resolve));
// Revalidation must never write synthetic data or the QA origin into the preview server's cache.
const qaRoot=join(process.cwd(),".next","qa-instance");
mkdirSync(join(qaRoot,".next"),{recursive:true});
for(const file of readdirSync(".next",{withFileTypes:true})){
  if(file.isDirectory()&&!["static","server"].includes(file.name))continue;
  cpSync(join(".next",file.name),join(qaRoot,".next",file.name),{recursive:true});
}
cpSync("prisma/migrations",join(qaRoot,"prisma/migrations"),{recursive:true});
cpSync("next.config.ts",join(qaRoot,"next.config.ts"));
for(const name of ["startup.ts","runtime.ts"]) cpSync(join("src","config",name),join(qaRoot,"src","config",name));
mkdirSync(join(qaRoot,"public"),{recursive:true});
cpSync("public/hand-in-hand-east-africa-logo-on-dark.png",join(qaRoot,"public","hand-in-hand-east-africa-logo-on-dark.png"));
for(const asset of ["hero-cheetah.jpg","hero-savannah-herd.jpg","hero-savannah-safari.jpg","mission-community-children.jpg"]) cpSync("public/"+asset,join(qaRoot,"public",asset));
cpSync("public/images/partners",join(qaRoot,"public/images/partners"),{recursive:true});
cpSync("public/hero-community.jpg",join(qaRoot,"public","hero-community.jpg"));
cpSync("public/hand-in-hand-east-africa-logo.png",join(qaRoot,"public","hand-in-hand-east-africa-logo.png"));
cpSync("package.json",join(qaRoot,"package.json"));
const worker = "node_modules/pdfjs-dist/build/pdf.worker.min.mjs";
cpSync(worker,join(qaRoot,worker));
const server = spawn(process.execPath, [join(process.cwd(),"node_modules/next/dist/bin/next"),"start","-H","127.0.0.1","-p","3196"], {
  cwd:qaRoot,
  windowsHide: true,
  env: { ...process.env, APP_ENV: process.env.SUPPLY_TESTS==="1"?"development":"test", NGO_DEMO: String(process.env.SUPPLY_TESTS==="1"), DATABASE_URL: url.href, AUTH_URL: base, SITE_URL: base,
    AUTH_SECRET: secret, JOB_ALERT_SECRET: secret, ADMIN_SECRET: "", SCREENING_RECOVERY_SECRET: password,
    RECRUITMENT_ORGANIZATION_SLUG: org, RECRUITMENT_UPLOAD_DIR: join(tmpdir(), "ngo-test-" + id),
    EMAIL_NOTIFICATIONS_ENABLED: "true", SMTP_HOST: "127.0.0.1", SMTP_PORT: String(smtp.address().port),
    SMTP_USER: "", SMTP_PASS: "", FROM_EMAIL: "test@example.invalid", SITE_NAME: "QA", ANTHROPIC_API_KEY: "" },
});
server.stderr.on("data", chunk => console.log(String(chunk).split("\n")[0].slice(0,90)));
const call = (path, cookie = "", body, headers = {}) => fetch(base + path, {
  redirect: "manual", headers: { cookie, origin: base, ...headers }, body,
  method: body ? "POST" : "GET", signal: AbortSignal.timeout(20000),
});
const json = (path, cookie, body) => call(path, cookie, JSON.stringify(body), {"Content-Type":"application/json"});
const cookies = res => res.headers.getSetCookie().map(v => v.split(";")[0]).join("; ");
async function login(provider, fields) {
  const res = await call("/api/auth/csrf");
  const {csrfToken} = await res.json();
  const signed = await call("/api/auth/callback/" + provider, cookies(res),
    new URLSearchParams({ csrfToken, password, ...fields }));
  const cookie = cookies(signed);
  const session = await (await call("/api/auth/session", cookie)).json();
  assert.equal(session?.user?.role, provider === "credentials" ? "admin" : provider);
  return cookie;
}
try {
  await new Promise((resolve,reject) => {
    const timer = setTimeout(() => reject(Error("Startup timed out")), 15000);
    server.stdout.on("data", b => { if (/Ready in/.test(String(b))) { clearTimeout(timer); resolve(); } });
    server.once("exit", () => { clearTimeout(timer); reject(Error("Startup failed")); });
  });
  assert.equal((await call("/api/health")).status,200);
  await sql(`INSERT INTO "Organization" (id,name,slug,"updatedAt") VALUES ($1,'Test',$2,now())`,[org,org]);
  for (const lang of ["en","sw","fr"]) {
    const page=await call("/"+lang);
    assert.equal(page.status,200,lang+" response "+page.status);
    const html=await page.text();
    assert.ok(html.includes('lang="' + lang + '"'));
  }
  console.log("Health and language checks passed");

  await sql(`INSERT INTO "User" (id,email,name,"passwordHash","updatedAt") VALUES ($1,$2,'Test',$3,now())`,[id,email,await bcrypt.hash(password,10)]);
  await sql(`INSERT INTO "Role" (id,"organizationId",name,"updatedAt") VALUES ($1,$2,'QA',now())`,[role,org]);
  await sql(`INSERT INTO "UserRole" ("userId","roleId") VALUES ($1,$2)`,[id,role]);
  for (const key of ["recruitment:read","recruitment:manage","cms:read","cms:manage","cms:users","cms:settings"]) {
    await sql(`INSERT INTO "Permission" (id,key,description) VALUES (gen_random_uuid(),$1,'QA') ON CONFLICT DO NOTHING`,[key]);
    await sql(`INSERT INTO "RolePermission" ("roleId","permissionId") SELECT $1,id FROM "Permission" WHERE key=$2`,[role,key]);
  }
  assert.equal((await json("/api/auth/register","",{fullName:"Sample Applicant",email:candidate,password})).status,201);
  const staff = await login("credentials",{identifier:email});
  const user = await login("candidate",{email:candidate});
  if(process.env.SUPPLY_TESTS==="1"){assert.equal(await (await call("/sitemap.xml")).text().then(xml=>xml.includes("<url>")),false);await (await import("./supply.mjs")).run({base,staff,sql,org,qaRoot,password,call,login});}else{
  for(const [cookie,destination] of [["","/admin/login?callbackUrl=%2Fadmin"],[staff,"/admin/dashboard"],[user,"/admin/unauthorized"]]){
    const response=await call("/staff-hub?callbackUrl=https://example.invalid",cookie);
    assert.equal(response.status,307);
    assert.equal(response.headers.get("location"),destination);
  }
  const dynamic={"project":"projects","story":"impact/success-stories","consultancy":"work-with-us/consultancies","tender":"work-with-us/tenders","event":"media/events","publication":"media/publications","report":"impact/annual-reports"};
  for(const [prefix,section] of Object.entries(dynamic)){
    await sql('INSERT INTO "CmsPage" (id,"organizationId","authorId",title,slug,locale,content,status,"publishedAt","updatedAt") VALUES (gen_random_uuid(),$1,$2,$3,$4,\'en\',$5,\'PUBLISHED\',now()-make_interval(mins=>1),now())',[org,id,"Routing sample",prefix+"-sample","Synthetic published content"]);
    const res=await call("/en/"+section+"/sample");
    if(res.status!==200)console.log("collection status",section,res.status,res.headers.get("x-robots-tag"),(await res.clone().text()).slice(0,65));
    assert.equal(res.status,200,section);
    assert.ok((await res.text()).includes("Synthetic published content"));
  }
  await sql('UPDATE "CmsPage" SET status=\'DRAFT\' WHERE "organizationId"=$1 AND slug=\'event-sample\'',[org]);
  assert.equal((await call("/en/media/events/sample")).status,404);
  const xml=await (await call("/sitemap.xml")).text();
  assert.ok(xml.includes("/en/projects/sample")&&!xml.includes("/media/events/sample"));
  console.log("Staff Hub, seven collections and unpublished record exclusion passed");
  const exportPath = "/api/admin/applications/export";
  assert.equal((await call(exportPath,user)).status,401);
  assert.equal((await call("/api/applications",staff)).status,401);
  console.log("Registration, both sessions and role boundaries passed");
  const detail = "Work with partner organizations to coordinate education projects.";
  const preferences = (value) => json("/api/candidate/preferences",user,value);
  const settings = { kind:"alerts", locale:"en", enabled:true };
  assert.equal((await preferences(settings)).status,204);
  assert.equal(sent,1);
  const message = transcript.replace(/=\r?\n/g,"").replaceAll("=3D","=");
  const tokenMatch = message.match(/alerts\?token=([a-f0-9.-]+)/);
  assert.ok(tokenMatch, "Email must include a confirmation link");
  const verifyLink = "/api/candidate/alerts?token="+tokenMatch[1];
  assert.equal((await call(verifyLink)).status,200);
  const confirm = () => call("/api/candidate/alerts","",new URLSearchParams({token:tokenMatch[1]}));
  assert.equal((await confirm()).status,200);
  assert.equal((await confirm()).status,400);
  console.log("Job alert confirmation and one-time link passed");
  const job = await json("/api/jobs",staff,{title:"Project manager",department:"Projects",location:"Arusha",
    employmentType:"FULL_TIME",workplaceType:"ON_SITE",summary:detail,description:detail,
    responsibilities:detail,requirements:detail,status:"PUBLISHED"});
  assert.equal(job.status,201);
  const {id: jobId,jobCode} = await job.json();
  assert.match(jobCode,/^HIHEATZ\/\d{3,}\/\d{4}$/);
  const year = Number(jobCode.split("/")[2]);
  const samples = await sql('SELECT recruitment_job_code($1,1) AS first, recruitment_job_code($1,1000) AS later, recruitment_job_year($2) AS rollover',
    [2026,"2026-12-31 21:00:00"]);
  assert.deepEqual(samples.rows[0],{first:"HIHEATZ/001/2026",later:"HIHEATZ/1000/2026",rollover:2027});
  assert.equal(year,Number(new Intl.DateTimeFormat("en",{year:"numeric",timeZone:"Africa/Dar_es_Salaam"}).format(new Date())));
  const updateSlug = slug => fetch(base+"/api/jobs/"+jobId,{method:"PATCH",headers:{cookie:staff,origin:base,"Content-Type":"application/json"},body:JSON.stringify({slug})});
  const jobHtml=await (await call("/en/work-with-us/careers/project-manager")).text();
  assert.ok(jobHtml.includes(jobCode));
  assert.ok(jobHtml.includes('"@type":"JobPosting"')&&jobHtml.includes('"datePosted"'));
  assert.match((await call("/en/work-with-us/careers/project-manager/apply")).headers.get("x-robots-tag"),/noindex/);
  assert.equal((await updateSlug("apply")).status,400);
  assert.equal((await updateSlug("project-manager")).status,200);
  assert.equal((await sql('SELECT "jobCode" FROM "RecruitmentJob" WHERE id=$1',[jobId])).rows[0].jobCode,jobCode);
  await sql(`UPDATE "CandidateJobAlert" SET "deliveredThrough"=now()-interval '2 hours' WHERE "candidateId"=(SELECT id FROM "Candidate" WHERE email=$1)`,[candidate]);
  const digest = () => call("/api/admin/job-alerts","","{}",{authorization:"Bearer "+secret}).then(r=>r.json());
  assert.equal((await digest()).sent,1);
  assert.equal((await digest()).sent,0);
  assert.equal(sent,2);
  assert.equal((await preferences({...settings,enabled:false})).status,204);
  assert.equal((await preferences({kind:"save", jobId, enabled:true})).status,204);
  const draft = {coverLetter:"Resume from here", answers:{experience:"",interest:"",salaryRange:""}};
  assert.equal((await preferences({kind:"draft",jobId,draft})).status,204);
  const resultsPage = await (await call("/en/work-with-us/careers?q=manager&location=Arusha&type=FULL_TIME&team=Projects&mode=ON_SITE&saved=1",user)).text();
  assert.ok(resultsPage.includes("Project manager") && resultsPage.includes("Continue draft"));
  assert.ok((await (await call("/sw/work-with-us/careers?q=no-match",user)).text()).includes("vac-empty"));
  const detailPage = await (await call("/en/work-with-us/careers/project-manager",user)).text();
  assert.ok(detailPage.includes("Role overview"));
  const apply = await (await call("/en/work-with-us/careers/project-manager/apply",user)).text();
  assert.ok(apply.includes("vac-wizard") && apply.includes("Resume from here"));
  assert.ok(!(await (await call("/en/work-with-us/careers/project-manager/apply")).text()).includes("Resume from here"));
  assert.ok((await (await call("/dashboard",user)).text()).includes("Continue draft"));
  console.log("Digest, opt out, filtered jobs, saved role, draft and sign-in gate passed");
  await sql(`INSERT INTO "RecruitmentJob" (id,"organizationId","createdById",title,slug,department,location,"employmentType",summary,description,responsibilities,requirements,status,"publishedAt","updatedAt")
    SELECT gen_random_uuid(),$1,$2,'Other job '||n,'other-'||n,'Operations','Moshi, Tanzania','FULL_TIME','Summary','Role','Tasks','Skills','PUBLISHED',now(),now()
    FROM generate_series(1,9) n`,[org,id]);
  const list = await (await call("/fr/work-with-us/careers?country=Tanzania&page=2",user)).text();
  assert.equal((list.match(/<article class="vac-card"/g) ?? []).length,1);
  assert.ok(list.includes("Précédent"));
  const form = new FormData();
  form.set("jobId",jobId);
  form.set("coverLetter",detail);
  form.set("consent","accepted");
  const profile = {
    firstName:"Sample", middleName:"", lastName:"Applicant", email:candidate,
    phone:"+255 700 000 000", address:"Dar es Salaam, Tanzania", nationality:"Tanzanian",
    birthCountry:"Tanzania", birthDate:"1990-01-01", education:"Community development degree",
    employed:"yes", currentOrganisation:"Example", currentPosition:"Coordinator",
    currentFrom:"2022-01-01",currentTo:"Present",leaving:"",moreEducation:"",
    previousOrganisation:"Previous",previousPosition:"Officer",previousFrom:"2018-01-01",
    previousTo:"2021-12-31",responsibilities:"",experience:"",expectedSalary:"TZS 2000000",
    currentSalary:"TZS 1000000",benefits:"Health insurance",notice:"One month",
  };
  if(process.env.IMPORT_TESTS==="1") await (await import("./application-import.mjs")).testImport(base,user,profile);
  form.set("profile",JSON.stringify(profile));
  form.set("certificate",new Blob(["{\\rtf1 Certificate}"],{type:"application/rtf"}),"test.rtf");
  form.set("resume",new Blob(["%PDF-1.4\n%%EOF"],{type:"application/pdf"}),"test.pdf");
  const application = await call("/api/applications",user,form);
  assert.equal(application.status,201);
  const {id: appId} = await application.json();
  const state = async () => (await sql('SELECT status FROM "RecruitmentApplication" WHERE id=$1',[appId])).rows[0].status;
  for(let i=0;i<40 && await state()==="SCREENING";i++) await delay(100);
  assert.equal(await state(),"IN_REVIEW");
  const dashboard = await (await call("/dashboard?submitted="+appId,user)).text();
  assert.ok(dashboard.includes("Application reference") && dashboard.includes(appId) && !dashboard.includes("Continue draft"));
  const completed = await (await call("/en/work-with-us/careers/project-manager/apply",user)).text();
  assert.ok(completed.includes("Already applied") && !completed.includes("vac-wizard"));
  assert.equal((await call("/api/applications",user,form)).status,409);
  const inboxPath = "/admin/recruitment/applications";
  const inbox = await call(inboxPath+"?status=IN_REVIEW&jobId="+jobId,staff);
  assert.equal(inbox.status,200);
  const listing = await inbox.text();
  assert.ok(listing.includes(inboxPath+"/"+appId) && listing.includes("Sample Applicant"));
  const otherStage = await call(inboxPath+"?status=HIRED&jobId="+jobId,staff);
  assert.ok(!(await otherStage.text()).includes(appId));
  assert.ok(!(await (await call(inboxPath,user)).text()).includes(appId));
  const report = await call("/api/admin/applications/export?jobId="+jobId,staff);
  assert.equal(report.status,200);
  assert.ok((await report.text()).includes("Sample Applicant"));
  const resume = "/admin/recruitment/applications/"+appId+"/resume";
  assert.equal((await call(resume,staff)).status,200);
  const certificate = resume+"?file=certificate";
  assert.equal(await (await call(certificate,staff)).text(),"{\\rtf1 Certificate}");
  assert.notEqual((await call(certificate,user)).status,200);
  const review = await (await call(inboxPath+"/"+appId,staff)).text();
  assert.ok(review.includes("Health insurance") && review.includes("Download professional certifications"));
  assert.notEqual((await call(resume,user)).status,200);
  console.log("Job, application, fallback, duplicate and private resume passed");
  await sql(`UPDATE "RecruitmentApplication" SET status='SCREENING',"updatedAt"=now()-interval '20 minutes' WHERE id=$1`,[appId]);
  const recover = () => call("/api/admin/screening/recover","","{}",{authorization:"Bearer "+password}).then(r=>r.json());
  const results = await Promise.all([recover(),recover()]);
  assert.equal(results[0].claimed + results[1].claimed,1);
  assert.equal(await state(),"IN_REVIEW");
  const token = randomBytes(32).toString("hex");
  const hash = createHash("sha256").update(token).digest("hex");
  await sql(`UPDATE "RecruitmentApplication" SET status='SHORTLISTED',"hrTokenHash"=$2,"aiScreenedAt"=now()-interval '8 days' WHERE id=$1`,[appId,hash]);
  const decide = () => call("/api/hr/action","",new URLSearchParams({token,action:"approve"}));
  await decide();
  assert.equal(await state(),"SHORTLISTED");
  await sql(`UPDATE "RecruitmentApplication" SET "aiScreenedAt"=now() WHERE id=$1`,[appId]);
  await Promise.all([decide(),decide()]);
  assert.equal(await state(),"INTERVIEW_APPROVED");
  assert.equal(sent,2);
  if(process.env.PORTAL_TESTS==="1")await (await import("./candidate-portal.mjs")).portalTests({fail:()=>{failNext=true;},base,user,staff,appId,jobCode,call,json,login,password,sql});
  console.log("Concurrent recovery, expired link, simultaneous decisions and SMTP capture passed");
  await sql(`INSERT INTO "RecruitmentApplication" (id,"organizationId","jobId","candidateName",email,"coverLetter","resumeObjectKey","resumeFileName","resumeSizeBytes","consentAt","updatedAt")
    SELECT gen_random_uuid(),$1,$2,'Batch '||i,i||'@example.invalid','Test',gen_random_uuid()::text,'file.pdf',12,now(),now() FROM generate_series(1,5001) i`,[org,jobId]);
  const csv = await (await call(exportPath+"?q=Batch&status=NEW&jobId="+jobId,staff)).text();
  assert.equal(new Set(csv.split("\r\n")).size,5002);
  const filtered = await (await call(exportPath+"?q=Applicant",staff)).text();
  assert.equal(filtered.split("\r\n").length,2);
  assert.equal((await (await call("/api/applications",user)).json()).length,1);
  const page = await (await call("/admin/recruitment/applications?q=Batch&page=2",staff)).text();
  assert.ok(page.includes("Previous") && page.includes("Next"));
  console.log("5001 unique export rows, search, candidate ownership and page 2 passed");
  assert.equal((await updateSlug("other-1")).status,409);
  assert.equal((await updateSlug("project-lead")).status,200);
  assert.equal((await updateSlug("field-lead")).status,200);
  for(const suffix of ["","/apply"]){
    const moved=await call("/en/work-with-us/careers/project-manager"+suffix+"?ref=site");
    assert.equal(moved.status,308);
    assert.equal(new URL(moved.headers.get("location"),base).href,base+"/en/work-with-us/careers/field-lead"+suffix+"?ref=site");
  }
  assert.equal((await updateSlug("project-manager")).status,409);
  console.log("Duplicate, reserved, historical URLs and direct follow-up redirects passed");
  if(process.env.IMPACT_TESTS==="1")await (await import("./impact-admin.mjs")).auditImpact({base,staff,user});
    if(process.env.PARTNER_TESTS==="1")await (await import("./partners-admin.mjs")).auditPartners({base,staff,user});
  if(process.env.CONTACT_TESTS==="1")await (await import("./contact-admin.mjs")).auditContact({base,staff,user,id,org,sql,json});
  if(process.env.STAFF_TESTS==="1")await (await import("./staff-access.mjs")).auditStaff({base,staff,user,org,login,call,sql,appId,password});
  if(process.env.CONSOLE_TESTS==="1"||process.env.PROCUREMENT_TESTS==="1"){
    const reviewerId=randomUUID(),identifier=reviewerId+"@example.invalid";
    await sql("INSERT INTO \"User\" (id,email,name,\"passwordHash\",\"updatedAt\") VALUES ($1,$2,$3,$4,now())",[reviewerId,identifier,"Reviewer",await bcrypt.hash(password,10)]);
    await sql("INSERT INTO \"UserRole\" (\"userId\",\"roleId\") VALUES ($1,$2)",[reviewerId,role]);
    const reviewer=await login("credentials",{identifier});
    if(process.env.PROCUREMENT_TESTS==="1"){
      const limitedId=randomUUID(),limitedRole=randomUUID(),limitedEmail=limitedId+"@example.invalid";
      await sql(`INSERT INTO "User" (id,email,name,"passwordHash","updatedAt") VALUES ($1,$2,$3,$4,now())`,[limitedId,limitedEmail,"Recruitment only",await bcrypt.hash(password,10)]);
      await sql(`INSERT INTO "Role" (id,"organizationId",name,"updatedAt") VALUES ($1,$2,$3,now())`,[limitedRole,org,"Recruitment staff"]);
      await sql(`INSERT INTO "UserRole" ("userId","roleId") VALUES ($1,$2)`,[limitedId,limitedRole]);
      for(const k of ["cms:read","recruitment:read"])await sql(`INSERT INTO "RolePermission" ("roleId","permissionId") SELECT $1,id FROM "Permission" WHERE key=$2`,[limitedRole,k]);
      const limited=await login("credentials",{identifier:limitedEmail});
      await (await import("./procurement.mjs")).auditProcurement({base,staff,user,reviewer,limited});
    }
    if(process.env.CONSOLE_TESTS==="1")await (await import("./console.mjs")).auditConsole({base,staff,user,reviewer});
  }
  if(process.env.LOAD_TESTS==="1")await (await import("./isolated-load.mjs")).measure({base,staff,sql});
  if(process.env.UI_TESTS==="1") await (await import("./portal-layouts.mjs")).auditPortals({base,staff,user,appId,jobId});
  }
} finally {
  server.kill();
  smtp.close();
  await db.end();
}
