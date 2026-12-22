import { strict as assert } from "node:assert";
import test from "node:test";
import { safeStaffCallback, staffReturnPath } from "../src/lib/staff-callback";
import { widgetLayout } from "../src/lib/dashboard-preferences";

test("staff links preserve admin sections and useful filters", () => {
  for (const path of ["/admin/website/contact-settings","/admin/contact-messages","/admin/health",
    "/admin/content/partners/settings","/admin/content/impact-statistics","/admin/content/training-modules",
    "/admin/procurement/reports","/admin/cms/posts/new","/admin/recruitment/applications"]) {
    assert.equal(safeStaffCallback(path),path);
  }
  assert.equal(staffReturnPath("/admin/contact-messages",new URLSearchParams("page=2&q=private&status=Unread&_rsc=123")),
    "/admin/contact-messages?status=Unread&page=2");
});

test("invalid login destinations use role-based routing",()=>{
  for(const path of [null,["/admin"],"/admin/unauthorized","/admin/login","https://example.invalid","/unknown","/admin/health#x"]) {
    assert.equal(safeStaffCallback(path),"/admin");
  }
});

test("dashboard recovers from damaged display preferences",()=>{
  for(const saved of [null,"invalid",'{"hidden":true}', '{"order":[],"hidden":[1],"closed":[]}']) {
    assert.deepEqual(widgetLayout(saved),{order:[],hidden:[],closed:[]});
  }
});
