import { redirect } from "next/navigation";

export default function LegacyAboutPage() {
  redirect("/en/who-we-are/about-us");
}
