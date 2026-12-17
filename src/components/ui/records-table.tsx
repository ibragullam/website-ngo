"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Children, useRef, useState, type ReactNode } from "react";

export function RecordsTable({ columns, children, className }: {
  columns: string[]; children: ReactNode; className: string;
}) {
  const rows = Children.toArray(children);
  const body = useRef<HTMLTableSectionElement>(null);
  const [sort, setSort] = useState<{col:number; direction:1|-1; order:number[]; source:ReactNode}>();
  const active = sort?.source === children ? sort : undefined;
  const order = active?.order ?? rows.map((_,i)=>i);
  function toggle(col:number) {
    if (!body.current) return;
    if (active?.col===col && active.direction===-1) { setSort(undefined); return; }
    const direction = active?.col === col ? -1 : 1;
    const values = Array.from(body.current.rows, (row,i)=>{
      const cell = row.cells[col];
      return { index:order[i], label:cell.dataset.sort ?? cell.textContent.trim() };
    });
    const collator = new Intl.Collator("en",{numeric:true,sensitivity:"base"});
    values.sort((a,b)=> direction*collator.compare(a.label,b.label));
    setSort({col, direction, order:values.map(v=>v.index), source:children});
  }
  return <table className={className}>
    <caption className="sr-only">Select a column to sort this page. Select it again to reverse or reset.</caption>
    <thead><tr>{columns.map((name,col)=>{
      const sorted = active?.col===col;
      const Icon = !sorted ? ArrowUpDown : active.direction===1 ? ArrowUp : ArrowDown;
      return <th key={name} scope="col" aria-sort={sorted ? active.direction===1?"ascending":"descending":undefined}>
        {name==="Actions" || name==="Open record" ? <span className="sr-only">{name}</span> :
          <button type="button" onClick={()=>toggle(col)} title={"Sort this page by "+name}>{name}<Icon size={14} aria-hidden="true"/></button>}
      </th>;
    })}</tr></thead>
    <tbody ref={body}>{order.map(index=>rows[index])}</tbody>
  </table>;
}
