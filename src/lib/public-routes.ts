import "server-only";
import { projects } from "./project-directory";
import { editions } from "@/features/newsletters/catalog";
import { notices } from "@/features/procurement/data";
import { activeJobs } from "@/features/recruitment/data";
import { findCmsOrganizationId } from "@/features/cms/shared";
import type { Locale } from "./locales";
import { entries, pagePath, validPageSlug, validSlug } from "./navigation";
import { pages, published, builtIn, related } from "./public-content";
import { prisma } from "./prisma";

// Both the visitor directory and search engine sitemap use this publication filter.
export async function publicRoutes(locale: Locale) {
  const organizationId = await findCmsOrganizationId();
  const select = { slug:true, title:true, updatedAt:true };
  const [rows, posts, jobs, procurement] = await Promise.all([
    pages(locale),
    prisma.cmsPost.findMany({where:{organizationId, locale, ...published()}, select, orderBy:{publishedAt:"desc"}}),
    prisma.recruitmentJob.findMany({where:{...activeJobs(), organizationId}, select, orderBy:{title:"asc"}}),
    notices(locale, false, Date.now()),
  ]);
  const paths = new Map<string, {label:string; lastModified?:Date}>();
  for (const {path,label} of entries) {
    if (builtIn.has(path) || related(path,rows).length) paths.set(path,{label:label[locale]});
  }
  for (const project of projects) if (project.path) paths.set(project.path,{label:project.title});
  for (const issue of editions) paths.set("media/newsletters/"+issue.slug,{label:issue.period});
  for (const row of rows) {
    if (validPageSlug(row.slug)) paths.set(pagePath(row.slug),{label:row.title,lastModified:row.updatedAt});
  }
  for(const tab of ["categories","prequalification","archive","awards"])paths.set("work-with-us/procurement/"+tab,{label:tab});
  for (const notice of procurement) {
    if (!notice.legacy) paths.set("work-with-us/procurement/"+notice.slug,{label:notice.title,lastModified:new Date(notice.publish)});
  }
  for (const post of posts) {
    if (validSlug(post.slug)) paths.set("media/news/"+post.slug,{label:post.title,lastModified:post.updatedAt});
  }
  for (const job of jobs) {
    if (validSlug(job.slug)) paths.set("work-with-us/careers/"+job.slug,{label:job.title,lastModified:job.updatedAt});
  }
  return Array.from(paths, ([path, item])=>({path,...item}));
}
