import {connection} from "next/server";
import {redirect} from "next/navigation";
import {staffDestination} from "@/lib/staff-routing";

export const instant=false;
export default async function Administration(){
  await connection();
  redirect(await staffDestination());
}
