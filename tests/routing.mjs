import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import {headerMenus,headerActions,entries,urlFor} from "../src/lib/navigation.ts";
const base="http://localhost:3000";
const dir="docs/testing/navigation";
await mkdir(dir,{recursive:true});
let checks=0,redirects=0;
assert.equal((await fetch(base+"/demo-assets/0.webp")).status,404);
const home=await (await fetch(base+"/en")).text();
assert.ok(!home.includes("Fictional content")&&!home.includes("125,000+")&&!home.includes("/demo-assets/")); 
const get=path=>fetch(base+path,{redirect:"manual"});
async function move(path,target){
 const r=await get(path+"?q=term&page=2");
 assert.equal(r.status,308,path);
 assert.equal(r.headers.get("location"),target+"?q=term&page=2",path);
 redirects++;
}
for(const [a,b] of Object.entries({"kuhusu-sisi":"who-we-are/about-us",programu:"what-we-do/programs",ajira:"work-with-us/careers",habari:"media/news",mawasiliano:"contact"}))await move("/"+a,"/en/"+b);
for(const [short,canonical] of Object.entries({
 "about-us":"who-we-are/about-us","mission-vision":"who-we-are/mission-vision",
 safeguarding:"what-we-do/safeguarding",partnerships:"what-we-do/partnerships",
 "our-approach":"what-we-do/our-approach",newsletters:"media/newsletters",procurement:"work-with-us/procurement"
})){
 await move("/"+short,"/en/"+canonical);
 for(const lang of ["en","sw","fr"])await move("/"+lang+"/"+short,"/"+lang+"/"+canonical);
}
for(const {path} of entries)if(path&&path!=="staff-hub")await move("/"+path,"/en/"+path);
for(const lang of ["en","sw","fr"]){
 for(const [a,b] of Object.entries({about:"who-we-are/about-us",programs:"what-we-do/programs",careers:"work-with-us/careers",news:"media/news","careers/example/apply":"work-with-us/careers/example/apply","news/example":"media/news/example"}))await move("/"+lang+"/"+a,"/"+lang+"/"+b);
 for(const {path} of entries){
   if(path==="staff-hub")continue;
   const url=urlFor(lang,path),r=await get(url),html=await r.text();
   assert.equal(r.status,200,url);
   assert.ok(html.includes('rel="canonical" href="'+base+url+'"'),url+" canonical");
   assert.ok(html.includes('name="description"')&&html.includes('property="og:title"')&&html.includes('name="twitter:card"'),url+" social");
   assert.ok(html.includes('hrefLang="sw"')||html.includes('hreflang="sw"'),url+" language");
   assert.ok(html.includes(path?"BreadcrumbList":"WebSite"),url+" schema");
   assert.ok(!html.includes("NEXT_HTTP_ERROR_FALLBACK"),url);
   checks++;
 }
}
for(const path of ["projects/ghost","impact/success-stories/no-item","media/news/absent","media/events/nothing","work-with-us/careers/apply","work-with-us/careers/missing/apply","projects/A_BAD","missing","work-with-us/tenders/not-present"]){
 assert.equal((await get("/en/"+path)).status,404,path);
}
const xml=await (await get("/sitemap.xml")).text();
const urls=Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
assert.ok(urls.length>0);
assert.equal(new Set(urls).size,urls.length);
for(const lang of ["en","sw","fr"]){
 for(const path of ["site-map","projects/locations","what-we-do/safeguarding"]){
  assert.ok(urls.includes(base+urlFor(lang,path)),path);
 }
}
for(const url of urls){
 assert.ok(url.startsWith(base+"/")&&!/\/(admin|auth|api|staff-hub|dashboard|apply)(\/|$)/.test(url),url);
 const r=await get(url.slice(base.length)),html=await r.text();
 assert.equal(r.status,200,url);
 assert.ok(html.includes('rel="canonical" href="'+url+'"')&&!html.includes('name="robots" content="noindex'),url);
}
assert.ok((await (await get("/robots.txt")).text()).includes(base+"/sitemap.xml"));
assert.equal((await get("/staff-hub")).status,307);
console.log({checks,redirects,sitemap:urls.length});
const browser=await chromium.launch();
const sizes=[[320,568],[375,667],[390,844],[430,932],[768,1024],[820,1180],[1024,768],[1280,800],[1366,768],[1440,900],[1920,1080],[2560,1440],[3840,2160]];
let menus=0,groups=0;
try{
for(const theme of ["light","dark"]){
 const page=await browser.newPage({colorScheme:theme,reducedMotion:"reduce"});
 page.setDefaultTimeout(5000);
 for(const lang of ["en","sw","fr"]){
 await page.goto(base+"/"+lang+"/impact/statistics",{waitUntil:"networkidle"});
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  const toggle=page.locator(".site-menu-toggle");
  const mobile=await toggle.isVisible();
  if(mobile)await toggle.click();
  const nav=page.locator("#public-navigation");
  await nav.waitFor();
  assert.equal(await page.locator(".site-header .site-brand").getAttribute("href"),"/"+lang);
  const top=nav.locator(":scope > a,.nav-trigger");
  assert.deepEqual((await top.allTextContents()).map(text=>text.trim()),[...headerMenus,...headerActions].map(item=>item.label[lang]));
  if(lang==="en")assert.deepEqual((await top.allTextContents()).map(text=>text.trim()),["About Us","Our Work","Media & Resources","Opportunities","Contact","Donate"]);
  assert.equal(await nav.locator("a[href*=staff]").count(),0);
  const staffAccess=page.locator("footer a[href=\"/staff-hub\"]");
  assert.equal(await staffAccess.count(),1);assert.ok(await staffAccess.isVisible());
  if(lang==="en")assert.equal((await staffAccess.innerText()).trim(),"Staff Access");
  assert.deepEqual(await nav.locator(":scope > a").evaluateAll(nodes=>nodes.map(a=>a.getAttribute("href"))),headerActions.map(n=>urlFor(lang,n.path)));
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  assert.ok(!overflow,lang+width+" overflow");
  for(const n of headerMenus){
    const button=page.locator("#toggle-"+n.id);
    await button.click();
    const list=page.locator("#links-"+n.id);
    await list.waitFor();
    const expected=n.links;
    assert.deepEqual(await list.locator("a").allTextContents(),expected.map(c=>c.label[lang]));
    assert.deepEqual(await list.locator("a").evaluateAll(nodes=>nodes.map(a=>a.getAttribute("href"))),expected.map(c=>urlFor(lang,c.path)));
    assert.equal(await list.locator('a[href="/'+lang+'/what-we-do/programs"]').count(),n.id==="work"?1:0);
    assert.equal(await list.locator('a[href^="/'+lang+'/media/"]').count(),n.id==="media"?4:0);
    if(lang==="en"&&n.id==="media"&&[390,1440].includes(width))await page.screenshot({path:dir+"/media-"+width+"-"+theme+".jpg"});
    const box=await list.boundingBox();
    assert.ok(box.x>=-1&&box.x+box.width<=width+1,lang+width+n.id);
    if(lang==="en"&&n.id==="work"&&[390,1440].includes(width))await page.screenshot({path:dir+"/"+width+"-"+theme+".jpg"});
    for(const link of await list.locator("a").all()){
      assert.ok(await link.isVisible());
      assert.ok(await link.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      groups++;
    }
    await page.keyboard.press("Escape");
    assert.equal(await list.isVisible(),false);
    menus++;
  }
  if(mobile)await page.keyboard.press("Escape");
 }
 await page.locator("#toggle-about").press("ArrowDown");
 await page.locator("#links-about a:focus").waitFor();
 await page.locator("main").click({position:{x:12,y:120}});
 assert.ok(!await page.locator("#links-about").isVisible());
 }
 await page.locator("#site-language").selectOption("sw");
 await page.waitForURL("**/sw/impact/statistics");
 await page.close();
}
}finally{await browser.close()}
await writeFile(dir+"/results.json",JSON.stringify({checks,redirects,sitemap:urls.length,menus,groups},null,2));
console.log({menus,groups});
