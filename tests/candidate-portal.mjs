import { chromium } from "playwright";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

export async function portalTests({
  fail,
  base,
  user,
  staff,
  appId,
  jobCode,
  call,
  json,
  login,
  password,
  sql,
}) {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || undefined,
  });
  async function session(cookie) {
    const page = await browser.newPage();
    await page
      .context()
      .addCookies(
        cookie
          .split("; ")
          .map((pair) => ({
            url: base,
            name: pair.split("=")[0],
            value: pair.slice(pair.indexOf("=") + 1),
          })),
      );
    page.setDefaultTimeout(10000);
    return page;
  }
  try {
    const second = randomUUID() + "@example.invalid";
    assert.equal(
      (
        await json("/api/auth/register", "", {
          email: second,
          password,
          fullName: "Other Applicant",
        })
      ).status,
      201,
    );
    const other = await login("candidate", { email: second });
    const m = await sql(
      'SELECT * FROM "CandidateMessage" WHERE "applicationId"=$1',
      [appId],
    );
    assert.equal(m.rows.length, 1);
    assert.equal(m.rows[0].category, "acknowledgment");
    assert.equal(m.rows[0].delivery, "Queued");
    const mid = m.rows[0].id;
    for (const path of [
      "/candidate/inbox/" + mid,
      "/candidate/applications/" + appId,
    ]) {
      const result = await (await call(path, other)).text();
      assert.ok(
        !result.includes("Sample Applicant") && !result.includes(jobCode),
      );
    }
    assert.equal(
      (await call("/api/candidate/files/" + appId + "?kind=resume", other))
        .status,
      404,
    );
    assert.equal(
      (await call("/api/candidate/files/" + appId + "?kind=resume", user))
        .status,
      200,
    );
    const page = await session(user);
    const hr = await session(staff);
    const url = base + "/admin/recruitment/communications";
    const go = async (p, path) => {
      await p.goto(path, { waitUntil: "domcontentloaded" });
      await p.waitForTimeout(450);
    };
    const dashboard = base + "/candidate/dashboard";
    await go(page, dashboard);
    await page.getByRole("heading", { name: /Welcome/ }).waitFor();
    for (const width of [320, 390, 768, 1366, 3840]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(350);
      assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
      if (width === 1366 || width === 390)
        await page.screenshot({
          path: ".private/candidate-" + width + ".png",
          fullPage: true,
        });
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.evaluate(() => {
      localStorage.setItem("theme", "dark");
      document.documentElement.classList.add("dark");
    });
    await page.waitForTimeout(400);
    await page.screenshot({ path: ".private/candidate-dark.png" });
    for (const path of [
      "profile",
      "settings",
      "documents",
      "applications",
      "saved-jobs",
      "interviews",
      "help",
      "inbox?search=received",
    ]) {
      await go(page, base + "/candidate/" + path);
      assert.ok(await page.locator(".cp-body").count(), path);
      if (path === "profile") {
        const employment = page.locator("select[name=employed]");
        await employment.selectOption("no");
        await page.locator("input[name=currentOrganisation]:disabled").waitFor();
        assert.ok(await page.locator("textarea[name=leaving]").isDisabled());
        assert.ok(await page.locator("input[name=previousOrganisation]").isEnabled());
        await employment.selectOption("yes");
        assert.equal(await page.locator("input[name=currentTo]").inputValue(), "Present");
      }
    }
    assert.ok(await page.locator(".unread").count());
    await go(page, base + "/candidate/inbox/" + mid);
    await page.getByRole("button", { name: "Mark read" }).click();
    await page.waitForURL("**/inbox?saved=1");
    assert.equal(await (await call("/api/candidate/unread", user)).json(), 0);
    await go(hr, url + "?application=" + appId);
    await hr
      .locator('form:has(button[value="SHORTLISTED"]) input[name=approve]')
      .check();
    await hr.locator('button[value="SHORTLISTED"]').click();
    await hr.waitForURL("**/communications?saved=1");
    await go(hr, url + "?view=interviews&application=" + appId);
    const schedule = hr.locator('form:has(button[value="schedule"])');
    await schedule.locator("[name=at]").fill("2035-02-02T10:00");
    await schedule.locator("[name=venue]").fill("Test office");
    await schedule.locator("[name=duration]").fill("45");
    await schedule.locator("[name=instructions]").fill("Test invitation");
    await schedule.locator("[name=approve]").check();
    await schedule.locator("button[value=schedule]").click();
    await hr.waitForURL("**/communications?saved=1");
    await go(page, base + "/candidate/interviews");
    await page.getByText("Confirm attendance").click();
    await page.waitForURL("**/interviews?saved=1");
    assert.match(
      await (
        await call("/api/candidate/files/" + appId + "?kind=calendar", user)
      ).text(),
      /DTSTART:20350202T070000Z/,
    );
    assert.equal(
      (await call("/api/candidate/files/" + appId + "?kind=calendar", other))
        .status,
      404,
    );
    await sql(
      'UPDATE "CandidateInterview" SET "startsAt"=now()-interval \'1 day\' WHERE "applicationId"=$1',
      [appId],
    );
    for (const action of ["COMPLETED", "REJECTED"]) {
      await go(hr, url + "?application=" + appId);
      await hr
        .locator('form:has(button[value="SHORTLISTED"]) input[name=approve]')
        .check();
      await hr.locator('button[value="' + action + '"]').click();
      await hr.waitForURL("**/communications?saved=1");
    }
    fail();
    await go(hr, url + "?view=queue");
    await hr.locator("button[value=dispatch]").click();
    await hr.waitForURL("**/communications?saved=1");
    const retry = await sql(
      `UPDATE "CandidateMessage" SET "nextAttempt"=now() WHERE "applicationId"=$1 AND delivery='Queued' AND attempts=1 RETURNING id`,
      [appId],
    );
    assert.equal(retry.rowCount, 1);
    await go(hr, url + "?view=queue");
    await hr.locator("button[value=dispatch]").click();
    await hr.waitForURL("**/communications?saved=1");
    const recovered = await sql(
      `SELECT outcome FROM "DeliveryAttempt" WHERE "messageId"=$1 ORDER BY "createdAt"`,
      [retry.rows[0].id],
    );
    assert.deepEqual(
      recovered.rows.map((r) => r.outcome),
      ["Retry scheduled", "Accepted"],
    );
    const history = await sql(
      'SELECT category,delivery FROM "CandidateMessage" WHERE "applicationId"=$1',
      [appId],
    );
    assert.equal(
      history.rows.filter((r) => r.delivery === "Accepted").length,
      4,
    );
    assert.equal(
      history.rows.filter((r) => r.category === "interviewRejection").length,
      1,
    );
    console.log(
      "Portal ownership, inbox, responsive pages, approval, interview, rejection and test SMTP passed",
    );
  } finally {
    await browser.close();
  }
}
