import {z} from "zod";
export const kinds=["Heading","Paragraph","Rich text","Image","Gallery","Video","Button","Quote","Statistic","Card","Columns","Divider","Space","Call to action","Contact","Download","Projects","News","Timeline","Accordion","Table","Hero","Chart","Social image","Introduction","Programs","Locations","Stories","Opportunities","Resources","Partners"] as const;
export function safeLink(s:string){
 if(/^\/api\/resources\/[0-9a-f-]{36}$/.test(s))return true;
 if(!s||/[\s\\\x00-\x1f]/.test(s))return false;
 if(/^\/(en|sw|fr)(\/[a-z0-9-]+)*\/?(#[\w-]+)?$/.test(s))return true;
 try{const u=new URL(s);return /^https:\/\//.test(s)&&!u.username&&!u.password&&!/^\/(admin|api|auth|staff-hub)(\/|$)/i.test(u.pathname)}catch{return false}
}
export const asset=/^\/uploads\/cms\/[a-f0-9-]{36}\.(jpg|png|webp)$/;
export const schema=z.array(z.object({
 kind:z.enum(kinds),title:z.string().max(200),text:z.string().max(50000),subtitle:z.string().max(300),url:z.string().max(600).refine(v=>!v||safeLink(v)),label:z.string().max(90),images:z.array(z.string().regex(asset)).max(24),layout:z.enum(["Standard","Wide","Split"]),tone:z.enum(["Plain","Tint","Dark"]),hidden:z.boolean(),motion:z.boolean(),limit:z.number().int().min(1).max(24)
}).refine(b=>b.kind!=="Video"||/^https:\/\/(www\.youtube-nocookie\.com\/embed\/[\w-]{11}|player\.vimeo\.com\/video\/\d+)$/.test(b.url))).max(80);
export type Block=z.infer<typeof schema>[number];
export function block(kind:Block["kind"],text=""):Block{return {kind,title:"",subtitle:"",text,url:"",label:"",images:[],layout:"Standard",tone:"Plain",hidden:false,motion:false,limit:6}}
export const prefix="NGO-BLOCKS:1";
export function parse(s:string){
 if(!s.startsWith(prefix))return null;
 try{return schema.parse(JSON.parse(s.slice(prefix.length)))}catch{return null}
}
export function serialize(list:Block[]){return prefix+JSON.stringify(list)}
export const modules=["organization","mission","vision","values","history","leadership","governance","partnership","safeguarding","program","pillar","project","indicator","story","event","report","newsletter","publication","research","album","video"];

export function excerpt(content:string){const items=parse(content);return (items?items.filter(b=>!b.hidden&&b.kind!=="Social image").map(b=>b.title+" "+b.text).join(" "):content).trim().slice(0,155)}

export function socialImage(content?:string){return content?parse(content)?.find(b=>!b.hidden&&b.kind==="Social image")?.images[0]:undefined}
