import {test} from "node:test";
import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {matchesSiteOrigin,requestAllowed,validateRuntime} from "../src/config/runtime";
import {logFailure} from "../src/lib/operational-log";

const secret = () => randomBytes(32).toString("hex");
const env = {APP_ENV:"production", NODE_ENV:"production", SITE_URL:"https://site.invalid",
  AUTH_URL:"https://site.invalid", AUTH_SECRET:secret(), NGO_DEMO:"false",
  DATABASE_URL:"postgresql://user:example@db.invalid/ngo?sslmode=verify-full",
  RECRUITMENT_ORGANIZATION_SLUG:"ngo", EMAIL_NOTIFICATIONS_ENABLED:"false"};
test("Hosted configuration fails closed without echoing values",()=>{
  validateRuntime(env);
  validateRuntime({...env,APP_ENV:"staging"});
  for (const changes of [{NGO_DEMO:"true"},{APP_ENV:"test"},{AUTH_URL:"https://other.invalid"},
    {AUTH_SECRET:"short"},{DATABASE_URL:"postgresql://user:example@db.invalid/ngo"},
    {ADMIN_SECRET:secret()},{JOB_ALERT_SECRET:env.AUTH_SECRET},{SMTP_PASS:"pass",EMAIL_NOTIFICATIONS_ENABLED:"true"},
    {ANTHROPIC_API_KEY:secret()},{NODE_TLS_REJECT_UNAUTHORIZED:"0"}]) {
    assert.throws(()=>validateRuntime({...env,...changes}), (e:Error)=>
      e.message.startsWith("Invalid runtime") && !e.message.includes(env.AUTH_SECRET) && !e.message.includes("postgresql:"));
  }
});
test("Only canonical proxy traffic and isolated local hosts are accepted",()=>{
  const good = {host:"site.invalid","x-forwarded-proto":"https"};
  assert.ok(requestAllowed(env,new Headers(good)));
  for (const changes of [{host:"localhost"},{"x-forwarded-host":"other.invalid"},{"x-forwarded-proto":"http"}])
    assert.ok(!requestAllowed(env,new Headers({...good,...changes} as Record<string,string>)));
  const dev = {...env,APP_ENV:"development",SITE_URL:"http://localhost:3000",AUTH_URL:"http://localhost:3000"};
  validateRuntime(dev);
  assert.ok(requestAllowed(dev,new Headers({host:"127.0.0.1:3000"})));
  assert.ok(!requestAllowed(dev,new Headers(good)));
});
test("Operational log omits exception and attached details",t=>{
  const out=t.mock.method(console,"error",()=>{});
  logFailure("test",new Error(env.AUTH_SECRET));
  const data=JSON.stringify(out.mock.calls[0].arguments);
  assert.ok(!data.includes(env.AUTH_SECRET));
  assert.match(data,/operation/);
});

test("Candidate registration accepts only the configured public origin behind a proxy",()=>{
  const local={SITE_URL:"http://localhost:8080"};
  const headers=new Headers({host:"localhost:3000",origin:local.SITE_URL});
  assert.ok(matchesSiteOrigin(headers,local));
  for(const origin of ["http://localhost:3000","https://other.invalid","null"]){
    headers.set("origin",origin);
    assert.equal(matchesSiteOrigin(headers,local),false);
  }
  headers.delete("origin");
  assert.equal(matchesSiteOrigin(headers,local),false);
});
