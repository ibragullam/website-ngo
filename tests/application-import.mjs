import assert from "node:assert/strict";
import {chromium} from "playwright";
import {zipSync,strToU8} from "fflate";
import CFB from "cfb";

function wordFixture(text) {
  const cfb = CFB.utils.cfb_new();
  const doc = Buffer.alloc(1024);
  doc.writeUInt16LE(0xa5ec);
  doc.write(text,512,"utf16le");
  const table = Buffer.alloc(21);
  table[0]=2;
  table.writeUInt32LE(16,1);
  table.writeUInt32LE(text.length,9);
  table.writeUInt32LE(512,15);
  CFB.utils.cfb_add(cfb,"WordDocument",doc);
  CFB.utils.cfb_add(cfb,"0Table",table);
  return CFB.write(cfb,{type:"buffer"});
}

export async function testImport(base,user,profile) {
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined});
  try {
    const page=await browser.newPage();
    page.setDefaultTimeout(10000);
    await page.context().addCookies(user.split("; ").map(pair=>{
      const i=pair.indexOf("=");
      return {name:pair.slice(0,i),value:pair.slice(i+1),url:base};
    }));
    await page.setContent("<p>Address: Dar es Salaam</p>");
    const pdf=await page.pdf();
    await page.goto(base+"/en/work-with-us/careers/project-manager/apply");
    const byName=name=>page.locator('[name="'+name+'"]');
    const text="Address: Dar es Salaam";
    const xml=strToU8("<doc><p>"+text+"</p></doc>");
    for(const [ext,buffer] of [
      ["rtf",Buffer.from("{\\rtf1 "+text+"}")],
      ["docx",Buffer.from(zipSync({"word/document.xml":xml}))],
      ["odt",Buffer.from(zipSync({"content.xml":xml}))],
      ["doc",wordFixture(text)],["pdf",pdf],
    ]) {
      await byName("address").fill("");
      await byName("import").setInputFiles({name:"sample."+ext,mimeType:"application/octet-stream",buffer});
      await page.waitForFunction(()=>document.querySelector("input[name=address]").value==="Dar es Salaam",null,{timeout:15000});
      console.log("Imported",ext);
    }
    for (const width of [390,1366]) {
      await page.setViewportSize({width,height:850});
      assert.equal(await page.evaluate(()=>document.body.scrollWidth),width);
    }
    await byName("employed").selectOption("no");
    for (const key of ["currentOrganisation","currentPosition","currentFrom","currentTo","leaving"]) {
      assert.ok(await byName(key).isDisabled());
      assert.equal(await byName(key).evaluate(el=>el.required),false);
    }
    assert.ok(await byName("previousOrganisation").isEnabled());
    await byName("employed").selectOption("yes");
    assert.equal(await byName("currentTo").inputValue(),"Present");
    for (const [k,v] of Object.entries(profile)) {
      if(v && k!=="employed" && k!=="currentTo") await byName(k).fill(v);
    }
    await byName("employed").selectOption("no");
    await byName("coverLetter").fill("I am applying for the advertised community development position.");
    await page.locator(".vac-wizard button[type=submit]").click();
    await byName("consent").waitFor();
    assert.equal(await page.locator(".vac-review").getByText("Current organisation").count(),0);
    assert.ok(await page.locator(".vac-review").getByText("Health insurance").isVisible());
    console.log("Application review and responsive layout passed");
  } finally {await browser.close();}
}
