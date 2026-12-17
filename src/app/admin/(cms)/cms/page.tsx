import { redirect } from "next/navigation";

export default function LegacyCmsDashboardRedirect() {
  redirect("/admin");
}
