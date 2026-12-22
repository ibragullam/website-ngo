"use client";
import {Area,CartesianGrid,ComposedChart,Line,ResponsiveContainer,Tooltip,XAxis,YAxis} from "recharts";
import type {Point} from "@/features/traffic/model";

export function Trend({data}:{data:Point[]}){
  return <figure style={{margin:"20px 0",minWidth:0}}>
    <figcaption><b style={{color:"var(--link)"}}>●</b> Estimated visitors　 <b style={{color:"#009EDB"}}>■</b> Page views</figcaption>
    <ResponsiveContainer width="100%" height={260} minWidth={0}>
      <ComposedChart data={data} margin={{top:18,right:18,bottom:4,left:0}}>
        <CartesianGrid vertical={false} stroke="var(--hairline)" />
        <XAxis dataKey="day" minTickGap={24} tickFormatter={v=>String(v).slice(5)} stroke="currentColor" fontSize={12}/>
        <YAxis width={45} allowDecimals={false} stroke="currentColor" fontSize={12}/>
        <Tooltip contentStyle={{background:"var(--paper)",borderRadius:10}} itemStyle={{color:"var(--ink)"}}/>
        <Area dataKey="views" name="Page views" stroke="#009EDB" fill="#50B4E9" fillOpacity={0.26} dot={data.length===1} isAnimationActive={false}/>
        <Line dataKey="visitors" name="Estimated visitors" stroke="var(--link)" strokeWidth={3} strokeDasharray="7 3" dot={data.length<16} isAnimationActive={false}/>
      </ComposedChart>
    </ResponsiveContainer>
  </figure>;
}
