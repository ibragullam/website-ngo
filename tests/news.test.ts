import assert from "node:assert/strict";
import test from "node:test";
import { hashtags, instagramUrl, sourceDate, sourceSchema } from "../src/features/news/model";

test("Instagram import restricts links to individual Instagram publications", () => {
  for (const url of ["https://instagram.com/handinhandea_tz/", "http://instagram.com/p/abc/", "https://instagram.com.invalid/p/abc/", "https://instagram.com/other/reel/abc/", "https://instagram.com/p/abc/extra"]) {
    assert.equal(instagramUrl.test(url), false);
  }
  for (const path of ["p/Abc_123-/", "reel/Abc_123-/?igsh=test", "handinhandea_tz/p/Abc_123-"]) {
    assert.equal(instagramUrl.exec("https://www.instagram.com/"+path)?.[1], "Abc_123-");
  }
});

test("import preserves the source calendar date and exact multiline caption", () => {
  const raw = {
    date:"2024-02-29", caption:" #test\n\n#école #test #test_2",
    url:"https://www.instagram.com/p/TEST_only/",
    mediaId:"43c4483f-38b8-4c87-96d8-bc93fc93d13f",
  };
  const source = sourceSchema.parse(raw);
  assert.deepEqual(source, raw);
  assert.equal(sourceDate(source).toISOString().slice(0,10), raw.date);
  assert.deepEqual(hashtags(source.caption),["#test","#école","#test_2"]);
  for(const change of [{date:"2025-02-29"},{mediaId:""},{caption:" "}]) {
    assert.equal(sourceSchema.safeParse({...raw,...change}).success,false);
  }
});
