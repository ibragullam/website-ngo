import Link from "next/link";
import { Widgets } from "@/components/cms/widgets";
import { DashboardRefresh } from "./refresh";
import { parse } from "@/features/cms/blocks";
import { prefix } from "@/features/contact/inbox";
import { rights } from "@/features/procurement/data";
import { requireCmsPermission } from "@/lib/cms-auth";
import { logFailure } from "@/lib/operational-log";
import { prisma } from "@/lib/prisma";
import styles from "./dashboard.module.css";

export const instant = false;

export default async function Dashboard({searchParams}: PageProps<"/admin/dashboard">) {
  const staff = await requireCmsPermission();
  const { organizationId, permissions } = staff;
  const canManage = permissions.has("cms:manage");
  const inbox = permissions.has("cms:settings");
  const hiring = permissions.has("recruitment:read");
  const procurement = (await rights(staff)).includes("read");
  const days = Number((await searchParams).days);
  const range = [7,30,90].includes(days) ? days : 30;
  const now = new Date();
  const since = new Date(now.getTime() - range * 86400000);
  const today = new Date(now.toISOString().slice(0,10));
  const base = { organizationId, deletedAt:null };
  const live = {...base, status:"PUBLISHED" as const, publishedAt:{lte:now}};
  const recent = {...live, publishedAt:{gte:since,lte:now}};
  const scheduled = {...live, publishedAt:{gt:now}};

  // Only independent reporting queries can degrade. Permission checks above must succeed.
  const failures: string[] = [];
  async function metric<T>(name:string, query:PromiseLike<T>) {
    try { return await query; }
    catch (error) {
      failures.push(name);
      logFailure("dashboard."+name,error);
      return null;
    }
  }
  const [pages,drafts,scheduledPages,scheduledPosts,posts,media,reviews,projects,activity,
    recentPosts,recentPages,events,unread,vacancies,inReview,applications,draftPosts] = await Promise.all([
    metric("pages",prisma.cmsPage.count({where:live})),
    metric("drafts",prisma.cmsPage.count({where:{...base,status:"DRAFT"}})),
    metric("scheduled_pages",prisma.cmsPage.count({where:scheduled})),
    metric("scheduled_posts",prisma.cmsPost.count({where:scheduled})),
    metric("posts",prisma.cmsPost.count({where:live})),
    metric("media",prisma.cmsMedia.count({where:base})),
    metric("reviews",prisma.cmsSetting.count({where:{organizationId,key:{startsWith:"review:"}}})),
    metric("projects",prisma.project.groupBy({by:["status"],where:base,_count:true})),
    metric("activity",prisma.auditLog.findMany({
      where:{organizationId,entityType:{in:["cms.page","cms.post","cms.media","cms.studio"]},createdAt:{gte:since}},
      orderBy:{createdAt:"desc"},take:10,
      select:{id:true,action:true,entityType:true,createdAt:true,actor:{select:{name:true}}},
    })),
    metric("recent_posts",prisma.cmsPost.count({where:recent})),
    metric("recent_pages",prisma.cmsPage.count({where:recent})),
    metric("events",prisma.cmsPage.findMany({where:{...live,slug:{startsWith:"event-"}},select:{content:true}})),
    inbox ? metric("inbox",prisma.cmsSetting.count({where:{
      organizationId,key:{startsWith:prefix},value:{path:["status"],equals:"Unread"},
    }})) : null,
    hiring ? metric("vacancies",prisma.recruitmentJob.count({where:{
      ...base,status:"PUBLISHED",OR:[{closingAt:null},{closingAt:{gte:today}}],
    }})) : null,
    hiring ? metric("reviews_hiring",prisma.recruitmentApplication.count({where:{organizationId,status:"IN_REVIEW"}})) : null,
    hiring ? metric("applications",prisma.recruitmentApplication.count({where:{organizationId,submittedAt:{gte:since}}})) : null,
    metric("draft_posts",prisma.cmsPost.count({where:{...base,status:"DRAFT"}})),
  ]);
  const unavailable = "Unavailable";
  const values: Record<string,string|number> = {
    "Published pages":pages ?? unavailable,
    "Published news":posts ?? unavailable,
    "Pending approvals":reviews ?? unavailable,
    "Scheduled":scheduledPages === null || scheduledPosts === null ? unavailable : scheduledPages+scheduledPosts,
    "Draft pages":drafts ?? unavailable,
    "Draft news":draftPosts ?? unavailable,
    "Media files":media ?? unavailable,
    "Active projects":projects ? (projects.find(x=>x.status==="ACTIVE")?._count ?? 0) : unavailable,
    "Upcoming events":events?.filter(e=>{
      const date=parse(e.content)?.find(b=>!b.hidden && b.title==="Event date")?.text;
      return date && new Date(date)>=today;
    }).length ?? unavailable,
  };
  if (inbox) values["Unread messages"]=unread ?? unavailable;
  if (hiring) {
    values["Active vacancies"]=vacancies ?? unavailable;
    values["In review"]=inReview ?? unavailable;
    values["Applications · "+range+" days"]=applications ?? unavailable;
  }
  const dates = new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Dar_es_Salaam",dateStyle:"medium",timeStyle:"short"});
  return <div className={`cms-page ${styles.dashboard}`}>
    <header className="cms-page-heading">
      <div>
        <p className="cms-eyebrow">Administration Console</p>
        <h1>Welcome, {staff.name.trim().split(/\s+/)[0]}</h1>
        <p>{staff.organizationName}</p>
      </div>
      <div className="studio-row">
        {canManage && <>
          <Link className="cms-button cms-button-primary" href="/admin/cms/pages/new">New page</Link>
          <Link className="cms-button cms-button-secondary" href="/admin/cms/posts/new">New post</Link>
        </>}
        <Link className="cms-button cms-button-secondary" href="/admin/cms/library?view=review">Review queue</Link>
      </div>
    </header>
    <nav className="hub-shortcuts" aria-label="Management shortcuts">
      <Link href="/admin/website">Website management</Link>
      <Link href="/admin/cms/library">Content management</Link>
      {inbox && <Link href="/admin/traffic">Website traffic</Link>}
      {inbox && <Link href="/admin/contact-messages?status=Unread">Unread messages {unread!==null && `(${unread})`}</Link>}
      {hiring && <Link href="/admin/recruitment/applications">Job applications {inReview !== null && "("+inReview+" in review)"}</Link>}
      {hiring && <Link href="/admin/recruitment">Recruitment management</Link>}
      {procurement && <Link href="/admin/procurement/overview">Procurement management</Link>}
    </nav>
    <div className={styles.toolbar}>
      <nav aria-label="Activity period">{[7,30,90].map(n=>
        <Link key={n} aria-current={range===n?"page":undefined} href={"/admin/dashboard?days="+n}>{n} days</Link>)}</nav>
      <DashboardRefresh timestamp={dates.format(now)}/>
    </div>
    {failures.length>0 && <p className={styles.warning} role="alert">Some dashboard figures could not load. Refresh to try again. Missing figures are marked as unavailable.</p>}
    <Widgets identity={organizationId+staff.userId} values={values}/>
    <div className="studio-grid">
      <section className="cms-panel studio">
        <h2>Publishing activity · {range} days</h2>
        {([["Pages",recentPages],["News",recentPosts]] as const).map(([key,count])=>
          <label key={key}>{key} · {count ?? unavailable}
            {count!==null && <progress max={Math.max(1,recentPages??0,recentPosts??0)} value={count}/>}
          </label>)}
        <h2>Project distribution</h2>
        {!projects ? <p>Project data unavailable.</p> : projects.length===0 ? <p>No projects recorded.</p> :
          projects.map(r=><p key={r.status}>{r.status.replaceAll("_"," ")} · {r._count}</p>)}
      </section>
      <section className="cms-panel">
        <h2>Recent activity · {range} days</h2>
        {!activity ? <p>Activity unavailable.</p> : !activity.length ? <p>No publishing activity in this period.</p> :
          <ol className="cms-activity-list">{activity.map(a=>
            <li key={a.id}><div><strong>{a.actor?.name || "System"} · {a.action}</strong><span>{a.entityType.slice(4)}</span></div>
              <time dateTime={a.createdAt.toISOString()}>{dates.format(a.createdAt)} EAT</time></li>)}</ol>}
      </section>
    </div>
  </div>;
}
