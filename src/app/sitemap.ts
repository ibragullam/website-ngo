import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { demoMode } from "@/config/demo";
import { locales } from "@/lib/locales";
import { urlFor } from "@/lib/navigation";
import { publicRoutes } from "@/lib/public-routes";
import { origin } from "@/lib/seo";

export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  await connection();
  if (await demoMode()) return [];
  const result:MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const {path,lastModified} of await publicRoutes(locale)) {
      result.push({url:origin()+urlFor(locale,path),lastModified});
    }
  }
  return result;
}
