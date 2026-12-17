import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {randomBytes} from "node:crypto";
import {once} from "node:events";
import {tmpdir} from "node:os";
import {setTimeout as delay} from "node:timers/promises";

// No network service beyond loopback. Synthetic host and unused database address.
const url="http://127.0.0.1:3197";
const config={...process.env,NODE_ENV:"production",APP_ENV:"staging",NGO_DEMO:"false",
  SITE_URL:"https://site.invalid",AUTH_URL:"https://site.invalid",AUTH_SECRET:randomBytes(40).toString("hex"),
  DATABASE_URL:"postgresql://test:unused@127.0.0.1:1/test?sslmode=verify-full",
  RECRUITMENT_UPLOAD_DIR:tmpdir(),RECRUITMENT_ORGANIZATION_SLUG:"sample",
  ADMIN_SECRET:"",SEED_ADMIN_PASSWORD:"",EMAIL_NOTIFICATIONS_ENABLED:"false",
  ANTHROPIC_API_KEY:"",AI_SCREENING_ENABLED:"false",JOB_ALERT_SECRET:"",SCREENING_RECOVERY_SECRET:"",
  NEXT_TELEMETRY_DISABLED:"1"};
const headers={host:"site.invalid","x-forwarded-proto":"https","x-forwarded-host":"site.invalid"};
async function request(path, extra={},method="GET"){
  const http=await import("node:http");
  return new Promise((resolve,reject)=>{
    const req=http.get(url+path,{method,headers:{...headers,...extra},timeout:5000},res=>{
      res.resume();resolve(res);
    });
    req.on("timeout",()=>req.destroy());req.on("error",reject);
  });
}
for(const invalid of [true,false]){
  const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3197"],
    {env:{...config,NGO_DEMO:invalid?"true":"false"},windowsHide:true});
  const exit=once(server,"exit");
  let log="";
  for(const out of [server.stdout,server.stderr])out.on("data",chunk=>log+=chunk);
  try{
    for(let i=0;i<120 && server.exitCode===null;i++){
      if(!invalid && log.includes("Ready in"))break;
      await delay(150);
    }
    if(invalid){
      if(!log.includes("NGO_DEMO")) console.log({status:server.exitCode,config:log.includes("config"),module:log.includes("Cannot find module")});
      assert.ok(server.exitCode!==null&&server.exitCode!==0&&log.includes("NGO_DEMO"),"unsafe startup must fail");
      assert.ok(!log.includes(config.AUTH_SECRET));
      continue;
    }
    assert.equal(server.exitCode,null,"staging process must start");
    assert.equal((await request("/admin/login",{"x-forwarded-proto":"http"})).statusCode,400);
    assert.equal((await request("/admin/login",{host:"other.invalid"})).statusCode,400);
    assert.equal((await request("/api/jobs",{origin:"https://other.invalid"},"POST")).statusCode,403);
    assert.equal((await request("/api/jobs",{origin:config.SITE_URL},"POST")).statusCode,401);
    assert.equal(new URL((await request("/en/work-with-us/tenders")).headers.location).origin,config.SITE_URL);
    const r=await request("/api/auth/csrf");
    assert.equal(r.statusCode,200);
    assert.match(r.headers["strict-transport-security"],/max-age=31536000/);
    assert.match(r.headers["x-robots-tag"],/noindex/);
    assert.equal(r.headers["x-content-type-options"],"nosniff");
    assert.equal(r.headers["x-frame-options"],"DENY");
    assert.match(r.headers['permissions-policy'],/camera=\(\)/);
    assert.match(r.headers['content-security-policy'],/object-src 'none'/);
    assert.doesNotMatch(r.headers['content-security-policy'],/unsafe-eval/);
    assert.equal(r.headers['referrer-policy'],'strict-origin-when-cross-origin');
    assert.ok(r.headers["set-cookie"]?.some(c=>c.includes("csrf-token")&&c.includes("Secure")&&c.includes("HttpOnly")&&c.includes("SameSite=Lax")));
    console.log("Startup refusal, staging origin checks, headers and Auth.js CSRF cookie passed");
  }finally{if(server.exitCode===null)server.kill();await exit}
}
