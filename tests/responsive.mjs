import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const baseline = process.argv.includes("--before");
const quick = process.argv.includes("--quick");
const channel = ["chrome","msedge"].find(c=>process.argv.includes("--"+c));
const name = (baseline ? "before" : quick ? "preview" : "after") + (channel ? "-"+channel : "");
const dir = "docs/design/screenshots/editorial-" + (process.argv.includes("--live")?"live-":"") + name;
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({channel});
const sizes = [[320,568],[375,667],[390,844],[430,932],[768,1024],[820,1180],[1024,768],[1280,800],[1366,768],[1440,900],[1920,1080],[2560,1440],[3840,2160]];
const paths = baseline || quick ? ["en","auth/login","en/work-with-us/careers"] : ["en","sw","fr","en/who-we-are/about-us","en/what-we-do/programs","en/media/news","en/contact","en/work-with-us/careers","auth/login","auth/register","admin/login","admin/unauthorized"];
const report = { browser:browser.version(), checks:0, overflow:[], errors:[], audits:[], menu:[], images:[] };
try {
for(const theme of baseline ? ["light"] : ["light","dark"]) {
  const context=await browser.newContext({colorScheme:theme,reducedMotion:"reduce",viewport:{width:1440,height:900}});
  await context.addInitScript(()=>{
    window.localMetrics={lcpMs:null,layoutShiftSum:0};
    new PerformanceObserver(list=>{window.localMetrics.lcpMs=Math.round(list.getEntries().at(-1).startTime)}).observe({type:"largest-contentful-paint",buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.localMetrics.layoutShiftSum+=e.value}).observe({type:"layout-shift",buffered:true});
  });
  const page=await context.newPage();
  page.on("pageerror",err=>report.errors.push([page.url(),err.message.slice(0,110)]));
  for(const path of paths){
    const response=await page.goto("http://localhost:3000/"+path,{waitUntil:"domcontentloaded",timeout:60000});
    await page.waitForSelector("main:not([aria-busy])",{timeout:30000});
    if(response.status()!==200) report.errors.push([path,response.status()]);
    if(path==="en/work-with-us/careers")await page.waitForSelector(".vac-search");
    await page.waitForLoadState("load");
    await page.evaluate(()=>document.fonts.ready);
    if(path==="en"){
      await page.waitForLoadState("networkidle");
      report[theme]=await page.evaluate(()=>window.localMetrics);
    }
    for(const [width,height] of sizes.filter(([w])=>!(baseline||quick)||[390,1440].includes(w))){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const result=await page.evaluate(()=>{
        const wide=[...document.querySelectorAll("main *,header *,footer *")].filter(x=>{
          const r=x.getBoundingClientRect();
          return r.width && r.height && (r.right>innerWidth+2||r.left< -2) && !x.closest(".site-hero-photo-backdrop,.join-banner-pattern,.about-story-art,.site-hero-orbit,.mission-art-ring,.site-mission-art,.site-news-image,.access-image,[aria-hidden=true],.sr-only");
        });
        return [document.documentElement.scrollWidth, ...wide.slice(0,5).map(e=>e.tagName+"."+e.className)];
      });
      report.checks++;
      if(result[0]>width+1||result.length>1)report.overflow.push([path,theme,width,...result]);
      if(!baseline && path==="en" && width<=1080 && await page.locator(".site-menu-toggle").isVisible()){
        await page.locator(".site-menu-toggle").click();
        await page.locator(".site-staff-link").waitFor({state:"visible",timeout:3000});
        await page.keyboard.press("Escape");
        if(await page.locator(".site-staff-link").isVisible())await page.locator(".site-menu-toggle").click();
        report.menu.push([theme,width]);
      }
      if([390,768,1280,1440,2560].includes(width) && ["en","en/work-with-us/careers","auth/login","en/what-we-do/programs","en/who-we-are/about-us","en/media/news","en/contact","admin/login"].includes(path) &&
        (theme==="light"||[390,1440].includes(width)) && (["en","auth/login","en/work-with-us/careers"].includes(path)||width===1440)){
        await page.evaluate(()=>Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>null))));
        const file=path.replaceAll("/","-")+"-"+width+"-"+theme+".jpg";
        await page.screenshot({path:dir+"/"+file,type:"jpeg",quality:85,animations:"disabled"});
        report.images.push(file);
      }
      if(!baseline && !quick && width===1440){
        await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
        const violations=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}})).violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,4).map(n=>[n.target.join(" "),n.failureSummary.slice(0,170)])]));
        report.audits.push([path,theme,violations]);
      }
    }
    if(quick&&path==="en"){
      const select=page.locator(".appearance select").first();
      for(const choice of ["dark","light","system"]){
        await select.selectOption(choice);
        await page.reload({waitUntil:"networkidle"});
        const dark=await page.locator("html").evaluate(el=>el.classList.contains("dark"));
        if(await select.inputValue()!==choice||dark!==(choice==="dark"||(choice==="system"&&theme==="dark")))report.errors.push([theme,choice]);
      }
    }
    console.log(path,theme,report.checks,report.overflow.length);
  }
  await context.close();
}
} finally {
  await writeFile(dir+"/results.json",JSON.stringify(report,null,2));
  await browser.close();
}
if(!baseline && (report.errors.length||report.overflow.length||report.audits.some(x=>x[2].length)))throw Error('Review responsive results');
