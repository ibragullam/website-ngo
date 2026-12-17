import test from "node:test";
import assert from "node:assert/strict";
import {blank,status,toLocal,day,accepting} from "../src/features/procurement/model.ts";
test("server status observes the exact opening, warning and closure boundaries",()=>{
 const now=Date.parse("2026-12-01T00:00:00Z");
 const n={...blank(),open:new Date(now).toISOString(),close:new Date(now+7*day).toISOString()};
 assert.equal(status(n,now-1),"Upcoming");
 assert.equal(status(n,now),"Open");
 assert.equal(status(n,now+4*day),"Closing soon");
 assert.equal(status(n,now+7*day),"Closed");
 assert.equal(status({...n,updates:[{type:"Extension"}]},now),"Extended");
 for(const decision of ["Archived","Cancelled","Awarded","Under review"])assert.equal(accepting(status({...n,decision},now)),false);
 assert.equal(toLocal(n.open),"2026-12-01T03:00");
 assert.equal(accepting(status({...n,close:""},now)),false);
});
