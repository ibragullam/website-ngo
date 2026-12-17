import test from "node:test";
import assert from "node:assert/strict";
import {parseMinute,approvedTime} from "../src/lib/publishing-time";
import {widgetLayout} from "../src/lib/dashboard-preferences";

test("Reject rolled dates, offsets and invalid hours",()=>{
  for(const input of ["2026-02-29T12:30","2028-04-31T11:00","2026-10-01T24:00","2026-10-01T12:00Z"])
    for(const zone of ["UTC","EAT"] as const) assert.equal(parseMinute(input,zone),null);
});
test("Preserve local midnight across leap day",()=>{
  assert.equal(parseMinute("2028-03-01T00:30","EAT")?.toISOString(),"2028-02-29T21:30:00.000Z");
});
test("Review respects future dates and publishes overdue submissions at approval",()=>{
  const now=new Date("2027-01-01Z"), future=parseMinute("2028-02-29T12:30","UTC");
  assert.equal(approvedTime(future,now).toISOString(),"2028-02-29T12:30:00.000Z");
  assert.equal(approvedTime(null,now),now);
  assert.equal(approvedTime(new Date(0),now),now);
});
test("Recover malformed dashboard preferences and retain valid ones",()=>{
  for(const input of ["{","null","{}",'{"order":1}','{"order":[],"hidden":[],"closed":[1]}'])
    assert.deepEqual(widgetLayout(input),{order:[],hidden:[],closed:[]});
  const valid={order:["Jobs"],hidden:[],closed:["Jobs"]};
  assert.deepEqual(widgetLayout(JSON.stringify(valid)),valid);
});
