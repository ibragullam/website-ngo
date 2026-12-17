import test from "node:test";
import assert from "node:assert/strict";
import {parseAdvice,reviewStatus,minimize,allowance} from "../src/features/recruitment/ai-policy";
test("Mock advice never rejects applicants and inconsistent output is refused",()=>{
 const mock=(score:number,recommendation:string)=>parseAdvice(JSON.stringify({score,recommendation,summary:"Synthetic test feedback only",strengths:[],gaps:[]}));
 assert.equal(reviewStatus(mock(20,"REJECT")),"IN_REVIEW");
 assert.equal(reviewStatus(mock(70,"REVIEW")),"IN_REVIEW");
 assert.equal(reviewStatus(mock(90,"SHORTLIST")),"SHORTLISTED");
 assert.throws(()=>mock(90,"REJECT"));
 assert.throws(()=>parseAdvice("unexpected"));
});
test("Screening budget and contact minimization",()=>{
 const take=allowance(1);
 assert.ok(take());assert.ok(!take());assert.ok(!allowance(0)());
 assert.doesNotMatch(minimize("someone@example.org +255 123 456 789"),/example|255/);
});
