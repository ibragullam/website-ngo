function paragraphs(text:string){
 return text.trim().split(/\n{2,}/).map((s,i)=><p key={i}>{s.replace(/\n/g," ")}</p>);
}
export function Transcript({text}:{text:string}){
 const [start,table]=text.split("Product Quantity sold Sales value");
 if(!table)return <>{paragraphs(text)}</>;
 const [values,...end]=table.trim().split(/\n{2,}/);
 const rows=Array.from(values.matchAll(/(.+?)\s+([\d,]+)\s+(?:TZS )?([\d,]+)(?=\n|$)/g));
 if(rows.length!==4)return <>{paragraphs(text)}</>;
 return <>
  {paragraphs(start.replace("THE COMMERCIAL RESULTS\n","").replace("Recorded Sales by Product",""))}
  <table className="journal-sales"><caption>Recorded sales by product</caption>
   <thead><tr><th scope="col">Product</th><th scope="col">Units sold</th><th scope="col">Sales (TZS)</th></tr></thead>
   <tbody>{rows.map(([,name,count,sales])=><tr key={name}><th scope="row">{name}</th><td>{count}</td><td>{sales}</td></tr>)}</tbody>
  </table>
  {paragraphs(end.join("\n\n").replace("What Comes Next?","\n\nWhat Comes Next?\n\n"))}
 </>;
}
