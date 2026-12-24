import type {MetadataRoute} from "next";
import {origin} from "@/lib/seo";
export default function robots():MetadataRoute.Robots{
  return {rules:{userAgent:"*",allow:"/",disallow:["/admin","/auth/","/api/","/staff-hub","/dashboard","/supplier-portal","/*/careers/*/apply"]},sitemap:origin()+"/sitemap.xml"};
}
