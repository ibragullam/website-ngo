import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { MarkdownContent } from "../src/components/cms/markdown-content";

test("renders formatted Markdown without executing raw HTML or unsafe links", () => {
  const html = renderToStaticMarkup(
    <MarkdownContent
      content={"## Safe heading\n\n**Bold** and [unsafe](javascript:alert(1))\n\n<script>alert(1)</script>"}
    />
  );

  assert.match(html, /<h3>Safe heading<\/h3>/);
  assert.match(html, /<strong>Bold<\/strong>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script/);
  assert.doesNotMatch(html, /href="javascript:/i);
});

import {block,excerpt,parse,prefix,safeLink,serialize} from "../src/features/cms/blocks";
import {theme,defaults} from "../src/features/cms/design";
 test("structured content tolerates Windows form encoding and excludes hidden blocks from SEO",()=>{
 const data=serialize([block("Rich text","Visible"),{...block("Paragraph","Private"),hidden:true}]);
 for(const sep of ["","\n","\r\n"]){const content=data.replace(prefix,prefix+sep);assert.equal(parse(content)?.length,2);assert.equal(excerpt(content),"Visible");const html=renderToStaticMarkup(<MarkdownContent content={content}/>);assert.ok(html.includes("Visible")&&!html.includes("Private")&&!html.includes(prefix))}
 });
test("controlled media, URL and theme choices",()=>{
 for(const path of ["javascript:alert(1)","//example.org","/admin","/api/applications","https://example.org/admin","data:text/html,test","/\\example.org"])assert.equal(safeLink(path),false);
 assert.equal(parse(serialize([{...block("Image"),images:["/private/cv.pdf"]}])),null);
 assert.equal(parse(serialize([{...block("Video"),url:"https://example.org/fake"}])),null);
 for(const lang of ["en","sw","fr"] as const){const design=defaults(lang);assert.ok(theme.safeParse(design).success);assert.ok(!theme.safeParse({...design,primary:"url(example)"}).success)}
});
