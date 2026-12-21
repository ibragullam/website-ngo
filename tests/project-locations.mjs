import {chromium} from "playwright";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {mkdir} from "node:fs/promises";

await mkdir(".private",{recursive:true});
const b=await chromium.launch();
try {
 for(const [lang,width,theme] of [["en",1440,"light"],["en",390,"light"],["sw",320,"dark"],["fr",900,"light"],["fr",768,"dark"]]){
  const p=await b.newPage({viewport:{width,height:950},colorScheme:theme});
  const errors=[];
  p.on("pageerror",e=>errors.push(e.name));
  const r=await p.goto("http://localhost:3000/"+lang+"/projects/locations",{waitUntil:"networkidle"});
  assert.equal(r.status(),200);
  const panel=p.locator('section[aria-labelledby="regional-title"]');
  await panel.screenshot({path:".private/regions"+width+".jpg",quality:92});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await panel.getByRole("button").count(),14);
  for(const name of ["Arusha","Kilimanjaro","Manyara","Iringa","Dodoma","Singida","Simiyu"]){
    const pair=panel.getByRole("button",{name,exact:true});
    await pair.last().click();
    assert.equal(await pair.first().getAttribute("aria-pressed"),"true");
    await pair.first().click();
    assert.equal(await pair.last().getAttribute("aria-pressed"),"false");
  }
  await panel.getByRole("button",{name:"Arusha"}).last().press("Enter");
  assert.equal(await panel.locator('[aria-pressed="true"]').count(),2);
  await p.addScriptTag({path:createRequire(import.meta.url).resolve("axe-core/axe.min.js")});
  const issues=await panel.evaluate(async el=>(await window.axe.run(el,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}})).violations.map(v=>v.id));
  console.log(lang,width,issues);
  assert.deepEqual(issues,[]);
  assert.deepEqual(errors,[]);
  await p.close();
 }
}finally{await b.close()}
