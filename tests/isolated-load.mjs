import {cpus,totalmem,freemem} from "node:os";
import {writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const sample=()=>cpus().reduce((a,{times:t})=>[a[0]+t.idle,a[1]+Object.values(t).reduce((x,y)=>x+y,0)],[0,0]);
export async function measure({base,staff,sql}){
 assert.equal(base,"http://localhost:3196");
 const stages=[10,25,50,100,250,500];
 const cap=Number(process.env.QA_VUS||25);
 assert.ok(stages.includes(cap));
 const paths=["/en","/sw","/en/projects","/en/media/news","/en/work-with-us/careers","/en/work-with-us/procurement","/en/work-with-us/careers?q=manager","/api/jobs","/admin/dashboard"];
 const run=async i=>{
   const path=paths[i%paths.length],start=performance.now();
   try{
    const r=await fetch(base+path,{headers:path==="/admin/dashboard"?{cookie:staff}:{},signal:AbortSignal.timeout(10000),redirect:"error"});
    const body=await r.text();
    return {ms:performance.now()-start,error:!r.ok||!body.length||(path==="/admin/dashboard"&&!body.includes("Administration Console"))};
   }catch{return {ms:performance.now()-start,error:true}}
 };
 const reports=[];
 for(const n of stages){
  if(n>cap||freemem()/totalmem()<0.1)break;
  const cpu=sample(),start=performance.now(),samples=[];
  let maxConnections=0,queryMs=0,stop=false,peak=0,busy=0;
  for(let round=0;round<3;round++){
    const pending=Promise.all(Array.from({length:n},(_,i)=>run(i+round)));
    await new Promise(resolve=>setTimeout(resolve,80));
    const t=performance.now();
    const {rows}=await sql("SELECT count(*)::int AS n FROM pg_stat_activity WHERE datname=current_database()");
    maxConnections=Math.max(maxConnections,rows[0].n);
    queryMs=Math.max(queryMs,performance.now()-t);
    const batch=await pending;
    samples.push(...batch);
    const end=sample();
    busy=Math.round(100*(1-(end[0]-cpu[0])/Math.max(1,end[1]-cpu[1])));
    peak=Math.max(peak,Math.round(100*(1-freemem()/totalmem())));
    if(batch.some(r=>r.error)||busy>=90||peak>=90||maxConnections>=40||batch.filter(r=>r.ms>3000).length/n>=0.05){stop=true;break}
  }
  const times=samples.map(r=>r.ms).sort((a,b)=>a-b),count=times.length;
  const p=x=>Math.round(times[Math.ceil(x*count)-1]);
  reports.push({users:n,count,errors:samples.filter(r=>r.error).length,meanMs:Math.round(times.reduce((a,b)=>a+b,0)/count),p50:p(.5),p95:p(.95),p99:p(.99),rps:+(count*1000/(performance.now()-start)).toFixed(1),hostCpuPct:busy,hostMemoryPct:peak,sampledConnections:maxConnections,maxProbeMs:+queryMs.toFixed(2),stop});
  if(stop)break;
 }
 await writeFile("docs/testing/load-local.json",JSON.stringify(reports,null,2)+"\n");
 console.log(reports);
 assert.ok(reports.length&&reports.every(r=>!r.errors));
}
