import type {Locale} from "@/lib/locales";
import {impactData} from "./data";
import type {Layout} from "./model";
import {Glance} from "./view";

export async function Impact({l,position,page=false}:{l:Locale;position?:Layout["position"];page?:boolean}){
 const {live,layout}=await impactData();
 if(!page&&(!layout.enabled||position&&position!==layout.position))return null;
 return <Glance l={l} items={live.filter(m=>page||m.home)} page={page}/>;
}
