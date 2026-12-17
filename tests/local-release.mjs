import {chromium} from "playwright";
import assert from "node:assert/strict";
const base="http://localhost:3000";
const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  const errors=[];
  page.on("response",r=>{if(r.request().resourceType()==="image" && r.status()>=400)errors.push("image "+r.status())});
  page.on("pageerror",e=>errors.push(e.name));
  await page.addInitScript(()=>{
    window.blocked=[];
    document.addEventListener("securitypolicyviolation",e=>window.blocked.push(e.effectiveDirective));
  });
  for(const path of ["/en","/sw","/fr","/admin/login","/auth/login","/en/work-with-us/careers","/en/work-with-us/procurement"]){
    const response=await page.goto(base+path,{waitUntil:"networkidle"});
    assert.equal(response.status(),200);
    assert.match(response.headers()["content-security-policy"],/frame-ancestors 'none'/);
    assert.equal(response.headers()["strict-transport-security"],undefined);
    assert.deepEqual(await page.evaluate(()=>window.blocked),[],path);
    assert.deepEqual(errors,[],path);
  }
}finally{await browser.close()}
assert.equal((await fetch("http://127.0.0.1:3010/api/applications",{method:"POST"})).status,403);
assert.equal((await fetch(base+"/demo-assets/0.webp")).status,404);
assert.equal((await fetch("http://127.0.0.1:3010/demo-assets/0.webp")).status,200);
const times=[];
for(let batch=0;batch<10;batch++){
  await Promise.all(["/api/health","/en","/sw","/en/work-with-us/careers"].map(async path=>{
    const start=performance.now();
    const r=await fetch(base+path,{redirect:"error",signal:AbortSignal.timeout(10000)});
    assert.equal(r.status,200);
    if(path==="/api/health")assert.deepEqual(await r.json(),{ready:true});
    else await r.arrayBuffer();
    times.push(Math.round(performance.now()-start));
  }));
}
times.sort((a,b)=>a-b);
console.log({pages:7,requests:times.length,concurrency:4,p50ms:times[19],p95ms:times[37],maxMs:times.at(-1)});
