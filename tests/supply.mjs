import bcrypt from "bcryptjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
export async function run({
  base,
  staff,
  sql,
  org,
  qaRoot,
  password,
  call,
  login,
}) {
  assert.equal(base, "http://localhost:3196");
  const rows = JSON.parse(readFileSync("prisma/supply.json", "utf8"));
  assert.equal(new Set(rows.map((r) => r.code)).size, 26);
  assert.equal(new Set(rows.map((r) => r.group)).size, 9);
  for (const r of rows)
    await sql(
      'INSERT INTO "SupplyCategory" (id,org,code,year,source,name,display,"group",position,active,updated) VALUES ($1,$2,$3,2027,$4,$4,$4,$5,$6,true,now())',
      [randomUUID(), org, r.code, r.source, r.group, r.position],
    );
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || undefined,
  });
  try {
    const page = await browser.newPage(),
      errors = [];
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 100)));
    page.on("response", (r) => {
      if (r.status() >= 500) errors.push(r.url().split("?")[0]);
    });
    const portal = base + "/supplier-portal",
      board = base + "/en/work-with-us/procurement";
    const visit = async (url) => {
      await page.goto(url);
      await page.waitForTimeout(450);
    };
    const layouts = async () => {
      for (const width of [320, 768, 1440, 3840]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => document.fonts.ready);
        const diff = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.ok(
          diff < 2,
          page.url().split("?")[0] + " width " + width + " overflow " + diff,
        );
      }
    };
    await visit(board);
    await page.locator(".pc-card").first().waitFor();
    await layouts();
    await visit(board + "/categories");
    await page
      .getByText("HIH/026/2027", { exact: true })
      .waitFor({ state: "attached" });
    await layouts();
    for (const tab of ["prequalification", "awards", "archive"])
      assert.equal(
        (await call("/en/work-with-us/procurement/" + tab)).status,
        200,
      );
    console.log("Public register, responsive pages and notice routes passed");
    const email = randomUUID() + "@example.invalid";
    const fill = (key, value) => page.locator("[name=" + key + "]").fill(value);
    const submit = () => page.getByRole("button", { name: "Continue" }).click();
    await visit(portal + "/register");
    await fill("name", "Example Supplier");
    await fill("email", email);
    await fill("password", password);
    await page.locator("[name=privacy]").check();
    await submit();
    await page.waitForURL("**sent=1");
    const capture = () =>
      JSON.parse(
        readFileSync(join(qaRoot, ".private/supplier-mail.jsonl"), "utf8")
          .trim()
          .split("\n")
          .at(-1),
      );
    assert.equal(capture().email, email);
    await visit(base + capture().path);
    await submit();
    await page.waitForURL("**confirmed=1");
    await fill("email", email);
    await fill("password", password);
    await submit();
    await page.waitForURL("**/dashboard");
    await page.getByText("Welcome, Example Supplier").waitFor();
    await layouts();
    await visit(portal + "/inbox");
    await page.getByText("Mark read").click();
    await page.waitForURL("**saved=1");
    await visit(portal + "/documents");
    await page.locator("input[type=file]").setInputFiles({
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.5\n%%EOF"),
    });
    await page.getByText("Save document").click();
    await page.waitForURL("**saved=1");
    const file = await page
      .locator("a[href*='supplier-documents']")
      .getAttribute("href");
    assert.equal((await page.request.get(base + file)).status(), 200);
    assert.equal((await call(file, staff)).status, 404);
    assert.equal((await call(file)).status, 404);
    assert.equal(
      (await call("/admin/procurement/register/export", staff)).status,
      200,
    );
    const admin = async (cookie) => {
      const p = await browser.newPage();
      await p.context().addCookies(
        cookie
          .split(/; */)
          .filter((s) => s.includes("session-token"))
          .map((s) => ({
            name: s.split("=")[0],
            value: s.slice(s.indexOf("=") + 1),
            url: base,
            httpOnly: true,
          })),
      );
      p.setDefaultTimeout(11000);
      return p;
    };
    const staffPage = await admin(staff);
    const rolePage = async (grant, suffix = "") => {
      const id = randomUUID(),
        role = randomUUID(),
        identifier = id + "@example.invalid";
      await sql(
        'INSERT INTO "User" (id,email,name,"passwordHash","updatedAt") VALUES ($1,$2,$3,$4,now())',
        [id, identifier, grant + suffix, await bcrypt.hash(password, 10)],
      );
      await sql(
        'INSERT INTO "Role" (id,"organizationId",name,"updatedAt") VALUES ($1,$2,$3,now())',
        [role, org, grant + suffix],
      );
      await sql('INSERT INTO "UserRole" ("userId","roleId") VALUES ($1,$2)', [
        id,
        role,
      ]);
      await sql(
        'INSERT INTO "RolePermission" ("roleId","permissionId") SELECT $1,id FROM "Permission" WHERE key=$2',
        [role, "cms:read"],
      );
      await sql(
        'INSERT INTO "CmsSetting" (id,"organizationId",key,value,"updatedAt") VALUES ($1,$2,$3,$4,now())',
        [randomUUID(), org, "proc-role:" + id, JSON.stringify(grant)],
      );
      return admin(await login("credentials", { identifier }));
    };
    const second = randomUUID() + "@example.invalid";
    await sql(
      'INSERT INTO "Supplier" (id,org,email,name,kind,profile,"passwordHash",verified) VALUES ($1,$2,$3,$4,$5,$6,$7,true)',
      [
        randomUUID(),
        org,
        second,
        "Second",
        "Company",
        "{}",
        await bcrypt.hash(password, 10),
      ],
    );
    const competitor = await login("supplier", { email: second });
    assert.equal((await call(file, competitor)).status, 404);
    const evaluator = await rolePage("Evaluation Committee Member"),
      approver = await rolePage("Procurement Approver");
    if (process.env.TENDER_EDITOR_TEST==="1") {
      const editor=await rolePage("Tender and Consultancy Editor");
      await editor.setViewportSize({width:1440,height:920});
      await editor.goto(base+"/admin/dashboard");
      const rail=editor.locator(".workspace-rail");
      await rail.locator("summary").filter({hasText:"Procurement Management"}).click();
      await rail.getByRole("link",{name:"Tenders & Consultancies"}).click();
      await editor.waitForURL("**/admin/procurement/opportunities");
      await editor.getByRole("link",{name:"New opportunity"}).click();
      await editor.locator("select[name=category]").waitFor();
      const options=await editor.locator("select[name=category] option").allTextContents();
      assert.deepEqual(options.sort(),["Consultancy","ITT","Invitation for Bids","Tender"]);
      await editor.locator("select[name=category]").selectOption("Consultancy");
      await editor.getByRole("button",{name:"Submit for review"}).waitFor();
      assert.equal(await editor.locator("button[value=approve],button[value=publish]").count(),0);
      console.log("Sidebar",await rail.evaluate(el=>getComputedStyle(el).backgroundImage));
      await editor.screenshot({path:".private/tender-editor.png"});
      for(const path of ["suppliers","awards","applications"]){
        await editor.goto(base+"/admin/procurement/"+path);
        await editor.waitForURL("**/admin/unauthorized");
      }
      console.log("Tender editor navigation, type restrictions, review submission controls and private route denial passed");
      return;
    }
    if (process.env.ADMIN_WORKSPACE === "1")
      return await (
        await import("./admin-workspace.mjs")
      ).inspect({ staffPage, base, org, sql, evaluator, approver });
    const committee = process.env.PANEL_TEST === "1";
    const secondMember =
        committee && (await rolePage("Evaluation Committee Member", " B")),
      final = committee && (await rolePage("Procurement Approver", " B"));
    const link = base + "/admin/procurement/register?tab=";
    const id = randomUUID(),
      live = {
        id,
        ref: "DEMO-TEST",
        title: "QA offline",
        category: "Tender",
        codes: [rows[0].code],
        method: "Physical delivery",
        updates: [],
        open: new Date(Date.now() - 50000),
        publish: new Date(Date.now() - 60000),
        close: new Date(Date.now() + 3600000),
      };
    await sql(
      'INSERT INTO "CmsSetting" (id,"organizationId",key,value,"updatedAt") VALUES ($1,$2,$3,$4,now())',
      [randomUUID(), org, "proc-item:" + id, JSON.stringify({ live })],
    );
    const act = async (p, op, expected = "saved") => {
      const button = p.locator("button[value=" + op + "]").first();
      const form = button.locator("xpath=ancestor::form");
      if (await form.locator("[name=reason]").count())
        await form.locator("[name=reason]").fill("Private QA rationale");
      await button.click();
      await p.waitForURL("**" + expected + "=1");
    };
    await staffPage.goto(link + "Applications");
    await staffPage.locator(".supply summary").first().click();
    await staffPage
      .locator("select[name=supplier]")
      .selectOption({ label: "Example Supplier" });
    await act(staffPage, "receipt");
    await staffPage.goto(link + "Applications");
    await staffPage.locator(".supply summary").first().click();
    await staffPage
      .locator("select[name=supplier]")
      .selectOption({ label: "Example Supplier" });
    await act(staffPage, "receipt", "error");
    await staffPage.goto(link + "Applications");
    await staffPage.locator(".supply summary").first().click();
    const closed = { ...live, close: new Date(Date.now() - 10000) };
    await sql(
      'UPDATE "CmsSetting" SET value=$1 WHERE "organizationId"=$2 AND key=$3',
      [JSON.stringify({ live: closed }), org, "proc-item:" + id],
    );
    await staffPage
      .locator("select[name=supplier]")
      .selectOption({ label: "Second" });
    await act(staffPage, "receipt", "error");
    assert.equal(
      (await sql('SELECT count(*) FROM "SupplyCase" WHERE notice=$1', [id]))
        .rows[0].count,
      "1",
    );
    assert.equal(
      (await evaluator.request.get(link.split("?")[0] + "/export")).status(),
      403,
    );
    await staffPage.goto(link + "Applications");
    await staffPage.locator("[name=criteria]").fill("QA rubric");
    if (committee) {
      await staffPage
        .locator("[name=assigned]")
        .selectOption({ label: "Evaluation Committee Member" });
      await staffPage
        .locator("[name=extra]")
        .selectOption({ label: "Evaluation Committee Member B" });
      await staffPage.locator("[name=dual]").check();
    }
    await act(staffPage, "assign");
    await evaluator.goto(link + "Evaluations");
    await evaluator.locator("[name=independent]").check();
    await evaluator.locator("[name=eligible]").selectOption("yes");
    await evaluator.locator("[name=technical]").fill("77");
    await act(evaluator, "evaluate");
    if (committee) {
      await secondMember.goto(link + "Evaluations");
      await secondMember.locator("[name=independent]").check();
      await secondMember.locator("[name=eligible]").selectOption("yes");
      await secondMember.locator("[name=technical]").fill("93");
      await act(secondMember, "evaluate");
    }
    await staffPage.goto(link + "Applications");
    await act(staffPage, "propose");
    assert.equal(await staffPage.locator("button[value=approve]").count(), 0);
    await approver.goto(link + "Evaluations");
    if (committee)
      await approver
        .getByText("average 85", { exact: false })
        .first()
        .waitFor();
    await act(approver, "approve");
    if (committee) {
      await approver.goto(link + "Evaluations");
      assert.equal(await approver.locator("button[value=approve]").count(), 0);
      await final.goto(link + "Evaluations");
      await act(final, "approve");
      console.log(
        "Sequential committee, consolidated scoring and independent endorsement passed",
      );
    }
    assert.ok(
      !(
        await (await call("/supplier-portal/applications", competitor)).text()
      ).includes("QA offline"),
    );
    await visit(portal + "/applications");
    await page.getByText("Selected", { exact: true }).waitFor();
    assert.ok(
      !(await page.locator("body").innerText()).includes(
        "Private QA rationale",
      ),
    );
    await staffPage.goto(link + "Communications");
    await act(staffPage, "capture");
    assert.equal(
      (
        await sql(
          'SELECT count(*) FROM "SupplyMessage" m JOIN "Supplier" s ON m."supplierId"=s.id WHERE s.org=$1 AND m.delivery=$2',
          [org, "Local capture"],
        )
      ).rows[0].count,
      "1",
    );
    console.log(
      "Offline receipt, duplicate rejection, evaluator assignment, decision separation, confidentiality and capture passed",
    );
    await staffPage.goto(link + "Communications");
    const nextCapture = staffPage.locator("button[value=capture]").first();
    const messageId = await nextCapture
      .locator("xpath=ancestor::form")
      .locator("input[name=id]")
      .inputValue();
    assert.match(messageId, /^[a-f0-9-]{36}$/);
    mkdirSync(
      join(qaRoot, ".private", "supplier-outbox", messageId + ".json"),
      { recursive: true },
    );
    await act(staffPage, "capture");
    const failed = await sql(
      'SELECT delivery,attempts FROM "SupplyMessage" WHERE id=$1',
      [messageId],
    );
    assert.deepEqual(failed.rows[0], { delivery: "Failed", attempts: 3 });
    console.log("Mock outbox retained the inbox row after three failed writes");
    await visit(portal + "/reset");
    await fill("email", email);
    await submit();
    await page.waitForURL("**sent=1");
    await visit(base + capture().path);
    await fill("password", password + "X");
    await submit();
    await page.waitForURL("**confirmed=1");
    assert.equal((await page.request.get(base + file)).status(), 404);
    assert.deepEqual(errors, []);
    console.log(
      "Supplier verification, sign-in, inbox, private PDF, export and reset session revocation passed",
    );
  } finally {
    await browser.close();
  }
}
