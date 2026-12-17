import {chromium} from 'playwright';
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(), rows=[];
try {
for(const width of [375,1366]) for(const path of ['/en','/en/work-with-us/careers','/en/work-with-us/procurement','/admin/login']){
 const page=await browser.newPage({viewport:{width,height:850}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.name));
 await page.addInitScript(()=>{
 window.metrics={lcp:null,shift:0};
 new PerformanceObserver(list=>window.metrics.lcp=Math.round(list.getEntries().at(-1).startTime)).observe({type:'largest-contentful-paint',buffered:true});
 new PerformanceObserver(list=>list.getEntries().forEach(e=>{if(!e.hadRecentInput)window.metrics.shift+=e.value})).observe({type:'layout-shift',buffered:true});
 });
 const response=await page.goto('http://localhost:3000'+path,{waitUntil:'networkidle'});
 await page.evaluate(()=>document.fonts.ready);
 const metrics=await page.evaluate(()=>({...window.metrics,overflow:document.documentElement.scrollWidth>innerWidth,bytes:performance.getEntriesByType('resource').reduce((a,e)=>a+e.transferSize,0)}));
 await page.addScriptTag({path:createRequire(import.meta.url).resolve("axe-core/axe.min.js")});
 const violations=await page.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
 rows.push({width,path,status:response.status(),...metrics,violations,errors});
 await page.close();
}
}finally{await browser.close()}
const phase=process.argv[2]==='before'?'before':'after';
await writeFile('docs/audit/'+phase+'.json',JSON.stringify(rows,null,2)+'\n');
for(const r of rows)if(r.status!==200||r.overflow||r.errors.length||r.violations.length){console.log(r);process.exitCode=1}
