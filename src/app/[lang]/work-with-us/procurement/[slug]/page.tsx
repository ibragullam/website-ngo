import {Procurement,procurementMeta} from "@/features/procurement/public";
export const instant=false;
type Props={params:Promise<{lang:string;slug:string}>};
export async function generateMetadata({params}:Props){const {lang,slug}=await params;return procurementMeta(lang,slug)}
export default async function Page({params}:Props){const {lang,slug}=await params;return <Procurement language={lang} slug={slug}/>}