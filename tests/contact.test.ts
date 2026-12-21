import assert from "node:assert/strict";
import test from "node:test";
import {mapsUrl,contactSchema,defaults,enquiry,telephone,subjectLabel} from "../src/features/contact/model";

test("Accept public directions without assuming an embed or coordinates",()=>{
 assert.ok(contactSchema.safeParse(defaults).success);
 assert.ok(!mapsUrl(defaults.directions,true));
 assert.ok(mapsUrl("https://www.google.com/maps/embed?pb=!1m2!3",true));
 for(const url of ["http://maps.app.goo.gl/x","https://evil.invalid/maps/place/a","https://maps.app.goo.gl.user.invalid/a","javascript:alert(1)","https://user@www.google.com/maps/place/a"]){
   assert.ok(!mapsUrl(url));assert.ok(!mapsUrl(url,true));
 }
 assert.ok(!contactSchema.safeParse({...defaults,latitude:"-3"}).success);
 assert.ok(!contactSchema.safeParse({...defaults,latitude:"95",longitude:"1"}).success);
 assert.equal(telephone(defaults.phone),"tel:+255743720805");
});
test("Enquiries validate consent, identity, message length and optional fields",()=>{
 const example={name:"Test",phone:"",company:"",email:"user@example.org",category:"Careers",message:"Sample question",locale:"sw",website:"",consent:"on"};
 assert.ok(enquiry.safeParse(example).success);
 assert.equal(subjectLabel("Careers","sw"),"Ajira");
 for(const change of [{name:" "},{email:"abc"},{website:"bot"},{phone:"1234567890123456"},{consent:""},{message:"short"},{message:"A".repeat(3001)}]){
  assert.ok(!enquiry.safeParse({...example,...change}).success);
 }
});
