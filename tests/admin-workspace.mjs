import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
export async function inspect({
  staffPage: p,
  base,
  org,
  sql,
  evaluator,
  approver,
}) {
  assert.equal(base, "http://localhost:3196");
  const url = process.env.QA_DATABASE_URL;
  assert.equal(new URL(url).host, "127.0.0.1:55486");
  execFileSync(
    process.execPath,
    ["--import", "tsx", "scripts/supply.ts", "--demo"],
    {
      env: {
        ...process.env,
        APP_ENV: "development",
        RECRUITMENT_ORGANIZATION_SLUG: org,
        DATABASE_URL: url,
      },
    },
  );
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 110)));
  p.on("response", (r) => {
    if (r.status() >= 500) errors.push(new URL(r.url()).pathname);
  });
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 110));
  });
  const dir = "docs/admin-preview/";
  mkdirSync(dir, { recursive: true });
  async function visit(path) {
    await p.goto(base + path);
    await p.locator("#staff-content h1").first().waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(250);
  }
  await p.setViewportSize({ width: 1440, height: 940 });
  await visit("/admin/dashboard");
  const paths = await p
    .locator(".workspace-rail nav a")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  assert.ok(paths.includes("/admin/procurement/overview"));
  await p.keyboard.press("Control+k");
  await p.getByLabel("Search commands").fill("DEMO Supplier");
  await p.getByRole("link",{name:"Supplier · DEMO Supplier 1"}).waitFor();
  await p.keyboard.press("Escape");
  await p.getByLabel("Collapse sidebar").click();
  await p.reload();
  await p.getByLabel("Expand sidebar").click();
  await p.setViewportSize({width:320,height:860});
  await p.getByLabel("Open navigation").click();
  await p.getByLabel("Close navigation").waitFor();
  await p.keyboard.press("Escape");
  await p.setViewportSize({width:1440,height:940});
  const images = {
    "/admin/dashboard": "dashboard",
    "/admin/procurement/overview": "procurement",
    "/admin/procurement/categories": "categories",
    "/admin/procurement/awards": "contracts",
    "/admin/settings/branding": "appearance",
    "/admin/procurement/opportunities": "opportunities",
    "/admin/recruitment": "recruitment",
  };
  for (const path of [...new Set([...Object.keys(images), ...paths])]) {
    try {
      await visit(path);
      assert.equal(new URL(p.url()).pathname, path);
      for (const width of images[path]
        ? [320, 390, 768, 1024, 1440, 3840]
        : [320, 1440]) {
        await p.setViewportSize({ width, height: 940 });
        await p.waitForTimeout(70);
        const overflow = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        if (overflow > 1)
          errors.push(path + " " + width + " overflow " + overflow);
        if (
          images[path] &&
          (width === 1440 || (width === 390 && path.endsWith("/overview")))
        ) {
          await p.waitForTimeout(300);
          await p.screenshot({
            path:
              dir + images[path] + (width === 390 ? "-mobile" : "") + ".png",
            fullPage: path.endsWith("/overview") && width === 1440,
          });
        }
      }
    } catch (e) {
      errors.push(path + " " + e.message.slice(0, 90));
    }
  }
  console.log(
    "Staff links",
    paths.length,
    "Issues",
    JSON.stringify(errors.slice(0, 18)),
  );
  const root = base + "/admin/procurement/";
  await p.setViewportSize({ width: 1440, height: 940 });
  await visit("/admin/procurement/categories");
  await p.getByLabel("Search Categories").fill("HIH/026/2027");
  assert.equal(await p.locator("tbody tr").count(), 1);
  const download = p.waitForEvent("download");
  await p.getByRole("button", { name: "CSV", exact: true }).click();
  assert.match((await download).suggestedFilename(), /csv$/);
  await visit("/admin/procurement/awards");
  const contract = (
    await sql('SELECT id FROM "SupplyContract" WHERE org=$1 AND stage=$2', [
      org,
      "Pending",
    ])
  ).rows[0].id;
  await evaluator.goto(root + "awards?id=" + contract);
  await evaluator.waitForURL("**/admin/unauthorized");
  await approver.goto(root + "awards?id=" + contract);
  await approver.locator("[name=reason]").fill("DEMO approval after review");
  await approver.locator("[value=authorize]").click();
  await approver.waitForURL("**saved=1");
  assert.equal(
    (await sql('SELECT stage FROM "SupplyContract" WHERE id=$1', [contract]))
      .rows[0].stage,
    "Approved",
  );
  await visit("/admin/settings/branding");
  await p.locator("[name=primary]").fill("#ffffff");
  assert.ok(await p.getByText("Save appearance draft").isDisabled());
  await p.getByText("Restore official defaults").click();
  await p.getByText("Save appearance draft").click();
  await p.waitForURL("**saved=1");
  console.log(
    "Table, export, contract separation, branding contrast and draft save passed",
  );
  assert.deepEqual(errors, []);
}
