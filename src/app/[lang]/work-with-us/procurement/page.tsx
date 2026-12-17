import {Procurement,procurementMeta} from "@/features/procurement/public";
export const instant=false;
type Props={params:Promise<{lang:string}>;searchParams:Promise<{category?:string}>};
export async function generateMetadata({params}:Props){return procurementMeta((await params).lang)}
export default async function Page({params,searchParams}:Props){
 const category=(await searchParams).category;
 return <Procurement language={(await params).lang} key={String(category)} category={typeof category==="string"?category:""}/>
}