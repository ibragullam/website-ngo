/* eslint-disable @next/next/no-img-element */
import {asset,safeLink,type Block} from "@/features/cms/blocks";
import {PlainMarkdown} from "./markdown-content";
export function Blocks({items}:{items:Block[]}){
 return <div className="studio-output">{items.map((b,i)=>{
 if(b.hidden||b.kind==="Social image")return null;
 if(b.kind==="Divider")return <hr key={i}/>;
 if(b.kind==="Space")return <div key={i} style={{height:b.limit*8}}/>;
 const rows=b.text.split("\n").filter(Boolean).slice(0,b.limit);
 const points=rows.map(r=>r.split("|")).filter(r=>r.length===2&&r[0].trim()&&r[1].trim()&&Number.isFinite(Number(r[1]))&&Number(r[1])>=0);
 const body=<PlainMarkdown content={b.text}/>;
 return <section key={i} className={["studio-section",b.tone,b.layout,b.motion?"animate-section":""].join(" ")}>
 {b.subtitle&&<small>{b.subtitle}</small>}
 {b.title&&(b.kind==="Hero"?<h1>{b.title}</h1>:<h2>{b.title}</h2>)}
 {b.images.length>0&&<div className="studio-images">{b.images.filter(x=>asset.test(x)).slice(0,b.limit).map(src=><img key={src} src={src} alt={b.title} loading={b.kind==="Hero"?"eager":"lazy"}/>)}</div>}
 {b.kind==="Video"&&/^https:\/\/(www\.youtube-nocookie\.com\/embed\/[\w-]{11}|player\.vimeo\.com\/video\/\d+)$/.test(b.url)?<iframe loading="lazy" title={b.title||"Video"} src={b.url} sandbox="allow-scripts allow-same-origin allow-presentation" allowFullScreen/>:null}
 {b.kind==="Chart"?<figure>{points.map(([name,value],j)=><div key={j}><span>{name} · {value}</span><meter aria-label={name} style={{display:"block",width:"100%",height:24}} min={0} max={Math.max(1,...points.map(a=>Number(a[1])))} value={Number(value)}/></div>)}</figure>:b.kind==="Table"?<div style={{overflowX:"auto"}}><table><tbody>{rows.map((r,j)=><tr key={j}>{r.split("|").map((v,k)=>j?<td key={k}>{v}</td>:<th key={k}>{v}</th>)}</tr>)}</tbody></table></div>:b.kind==="Accordion"?rows.map((r,j)=><details key={j}><summary>{r.split("|")[0]}</summary>{r.split("|").slice(1).join("|")}</details>):b.kind==="Quote"?<blockquote>{body}</blockquote>:b.kind==="Timeline"?<ol>{rows.map((r,j)=><li key={j}>{r}</li>)}</ol>:b.kind==="Statistic"?<strong style={{fontSize:"2em"}}>{b.text}</strong>:["Columns","Projects","News","Programs","Stories","Partners","Opportunities","Resources","Locations"].includes(b.kind)?<div className="studio-images">{rows.map((r,j)=><article key={j}><PlainMarkdown content={r}/></article>)}</div>:body}
 {b.kind!=="Video"&&safeLink(b.url)&&<a className="studio-cta" href={b.url}>{b.label||b.title||b.url}</a>}
 </section>})}</div>
}