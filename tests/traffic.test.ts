import {test} from "node:test";
import assert from "node:assert/strict";
import {eatDay,trafficFilters,fillDays,reportCsv,publicPath} from "../src/features/traffic/model";

test("Traffic reports use Tanzania midnight and validate date and page filters",()=>{
  const today=eatDay(new Date("2026-12-31T21:00:00Z"));
  assert.equal(today,"2027-01-01");
  for(const q of ["to=2027-01-02","from=2025-01-01","from=2026-12-31&to=2026-12-25","from=2026-11-31","language=fr&path=/sw","device=Other"]){
    assert.equal(trafficFilters(new URLSearchParams(q),today),null);
  }
  for(const p of ["/admin","/en/login","/fr/account","/en/jobs/apply","/en?email=a","/sw/../private"])assert.equal(publicPath(p),false);
});

test("Traffic exports preserve filters, zero days and period-level distinct counts",()=>{
  const f=trafficFilters(new URLSearchParams("from=2026-12-30&language=en&device=Mobile&path=/en"),"2027-01-01")!;
  const counts={visitors:1,views:2};
  const daily=fillDays(f,new Map([[f.from,counts],[f.to,counts]]));
  assert.deepEqual(daily[1],{day:"2026-12-31",visitors:0,views:0});
  const csv=reportCsv(f,{daily,pages:[{path:"/en",visitors:1,views:4}],visitors:1,views:4});
  assert.ok(csv.includes('"Total","All matching pages","1","4","2026-12-30","2027-01-01","en","Mobile","/en"'));
  assert.ok(csv.includes('"Day","2026-12-31","0","0"'));
});
