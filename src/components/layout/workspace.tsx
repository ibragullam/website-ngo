"use client";
import { findRecords } from "@/app/admin/find";
import { readPreference, savePreference } from "@/lib/dashboard-preferences";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Globe,
  MessagesSquare,
  ChartColumn,
  Search,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileImage,
  BookOpen,
  FileText,
  Folder,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PanelsTopLeft,
  Plus,
  Settings,
  Tags,
  Users,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { SiteBrandLogo } from "@/components/site/site-brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

const entries = {
  overview: ["/admin/dashboard", "Dashboard", LayoutDashboard],
  website: ["/admin/website", "Website overview", Globe],
  contactSettings: [
    "/admin/website/contact-settings",
    "Contact details",
    Settings,
  ],
  traffic: ["/admin/traffic", "Website traffic", ChartColumn],
  inbox: ["/admin/contact-messages", "Contact messages", MessagesSquare],
  engagement: ["/admin/engagement", "Contact channels", MessagesSquare],
  seo: ["/admin/seo", "Search visibility", Search],
  branding: [
    "/admin/settings/branding",
    "Branding & appearance",
    PanelsTopLeft,
  ],
  purchasing: [
    "/admin/procurement/overview",
    "Procurement overview",
    LayoutDashboard,
  ],
  opportunities: [
    "/admin/procurement/opportunities",
    "Tenders & Consultancies",
    BriefcaseBusiness,
  ],
  register: ["/admin/procurement/categories", "Procurement categories", Tags],
  qualify: [
    "/admin/procurement/prequalification",
    "Prequalification",
    ClipboardList,
  ],
  vendors: ["/admin/procurement/suppliers", "Supplier register", Users],
  cases: ["/admin/procurement/applications", "Submissions", Folder],
  scores: [
    "/admin/procurement/evaluations",
    "Evaluations & approvals",
    ClipboardList,
  ],
  contracts: ["/admin/procurement/awards", "Contracts & awards", BookOpen],
  mail: [
    "/admin/procurement/communications",
    "Supplier communications",
    MessagesSquare,
  ],
  suppliers: [
    "/admin/procurement/register",
    "Supplier management",
    BriefcaseBusiness,
  ],
  reports: ["/admin/procurement/reports", "Notice reports", ChartColumn],
  procurement: ["/admin/cms/procurement", "Opportunities", BriefcaseBusiness],
  studio: ["/admin/cms/studio", "Homepage & appearance", PanelsTopLeft],
  training: ["/admin/content/training-modules", "Training Modules", BookOpen],
  impactStats: [
    "/admin/content/impact-statistics",
    "Impact Statistics",
    LayoutDashboard,
  ],
  partners: ["/admin/content/partners", "Partnerships", Users],
  library: ["/admin/cms/library", "Content & reviews", Folder],
  posts: ["/admin/cms/posts", "Posts", FileText],
  pages: ["/admin/cms/pages", "Pages", PanelsTopLeft],
  media: ["/admin/cms/media", "Media library", FileImage],
  categories: ["/admin/cms/categories", "Categories", Folder],
  tags: ["/admin/cms/tags", "Tags", Tags],
  users: ["/admin/cms/users", "Users", Users],
  health: ["/admin/health", "System health", Settings],
  settings: ["/admin/cms/settings", "Site settings", Settings],
  hiring: ["/admin/recruitment", "Recruitment dashboard", LayoutDashboard],
  jobs: ["/admin/recruitment/jobs", "Job postings", BriefcaseBusiness],
  applications: [
    "/admin/recruitment/applications",
    "Applications",
    ClipboardList,
  ],
  communications: [
    "/admin/recruitment/communications",
    "Communications",
    MessagesSquare,
  ],
  newJob: ["/admin/recruitment/jobs/new", "Create a job", Plus],
} as const;
type Key = keyof typeof entries;
type Group = { title: string; keys: Key[] };

export function Workspace({
  children,
  name,
  organization,
  email,
  cms,
  decisions,
  permissions,
  pending,
}: {
  children: ReactNode;
  name: string;
  organization: string;
  email: string;
  cms: boolean;
  decisions: number;
  permissions: string[];
  pending?: number;
}) {
  const path = usePathname();
  const quick = useRef<HTMLDialogElement>(null),
    alerts = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  const [query, filter] = useState("");
  const [matches, showRecords] = useState<{
    term: string;
    hits: Awaited<ReturnType<typeof findRecords>>;
  }>({ term: "", hits: [] });
  useEffect(() => {
    if (query.trim().length < 2) return;
    let current = true;
    const timer = setTimeout(
      () =>
        findRecords(query)
          .then((hits) => {
            if (current) showRecords({ term: query, hits });
          })
          .catch(() => {}),
      300,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query]);
  const [locale, language] = useState("en");
  const [compact, setCompact] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const profile = useRef<HTMLDetailsElement>(null);
  const heading = "Administration Console";
  const can = (p: string) => permissions.includes(p);
  const home = can("cms:read") ? "/admin/dashboard" : "/admin/recruitment";
  const groups: Group[] = [];
  if (can("cms:read")) {
    groups.push({ title: "Dashboard", keys: ["overview"] });
    groups.push({
      title: "Website management",
      keys: can("cms:settings")
        ? ["website", "studio", "pages", "contactSettings"]
        : ["website", "pages"],
    });
    groups.push({
      title: "Media & communications",
      keys: can("cms:manage")
        ? [
            "library",
            "posts",
            "media",
            "categories",
            "tags",
            "partners",
            "impactStats",
            "training",
          ]
        : ["library", "posts", "media"],
    });
  }
  if (can("recruitment:read")) {
    const keys: Key[] = ["hiring", "jobs", "applications"];
    if (can("recruitment:manage")) keys.push("communications", "newJob");
    groups.push({ title: "Recruitment management", keys });
  }
  const registerAccess = ["intake", "audit", "decide"].some((k) =>
    can("procurement:" + k),
  );
  if (can("procurement:read")) {
    const keys: Key[] = ["purchasing", "opportunities"];
    if (!can("procurement:tender-editor")) keys.push("register");
    if (registerAccess) keys.push("qualify", "vendors", "cases");
    if (registerAccess || can("procurement:evaluate")) keys.push("scores");
    if (can("procurement:decide") || can("procurement:audit"))
      keys.push("contracts");
    if (registerAccess) keys.push("mail");
    groups.push({ title: "Procurement Management", keys });
  }
  if (can("cms:read")) {
    if (can("cms:settings"))
      groups.push({ title: "Engagement", keys: ["engagement", "inbox"] });
    groups.push({
      title: "Reports & analytics",
      keys: [
        "seo",
        ...(can("cms:settings") ? ["traffic" as const] : []),
        ...(can("procurement:read") ? ["reports" as const] : []),
      ],
    });
    if (can("cms:users"))
      groups.push({ title: "User management", keys: ["users"] });
    if (can("cms:settings"))
      groups.push({
        title: "System settings",
        keys: can("cms:users")
          ? ["settings", "branding", "health"]
          : ["settings", "branding"],
      });
  }
  const current = path.startsWith("/admin/cms/procurement")
    ? "opportunities"
    : path.startsWith("/admin/procurement/register")
      ? "purchasing"
      : groups
          .flatMap((g) => g.keys)
          .filter((k) => {
            const href = entries[k][0];
            return path === href || path.startsWith(href + "/");
          })
          .sort((a, b) => entries[b][0].length - entries[a][0].length)[0];
  const title = current ? entries[current][1] : heading;
  const target = current ? entries[current][0] : home;
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setCompact(readPreference("staff-compact") === "1"),
    );
    const command = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        search.current?.showModal();
      }
    };
    document.addEventListener("keydown", command);
    const close = (event: Event) => {
      if (profile.current && !profile.current.contains(event.target as Node))
        profile.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", command);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  function menu(small: boolean) {
    return (
      <>
        <Link
          className="workspace-logo"
          href={home}
          onClick={() => drawer.current?.close()}
        >
          <SiteBrandLogo className="workspace-mark" onDark />
          {!small && <small>Tanzania · Staff console</small>}
        </Link>
        <nav aria-label="Staff navigation">
          {groups.map((group) => {
            const GroupIcon = entries[group.keys[0]][2];
            const links = group.keys.map((k) => {
              const [href, label, Icon] = entries[k];
              return (
                <Link
                  key={k}
                  href={href}
                  aria-label={label}
                  title={label}
                  aria-current={k === current ? "page" : undefined}
                  onClick={() => drawer.current?.close()}
                >
                  <Icon size={19} aria-hidden="true" />
                  {!small && <span>{label}</span>}
                  {!small && k === "scores" && decisions > 0 && (
                    <b className="count">{decisions}</b>
                  )}
                </Link>
              );
            });
            return small ? (
              <div key={group.title}>{links}</div>
            ) : (
              <details
                key={group.title}
                open={!!current && group.keys.includes(current)}
              >
                <summary>
                  <GroupIcon size={16} />
                  <span style={{ flex: 1 }}>{group.title}</span>
                  <ChevronDown size={15} />
                </summary>
                {links}
              </details>
            );
          })}
        </nav>
        <Link
          className="workspace-exit"
          title="View website"
          aria-label="View website"
          href={"/" + locale}
          target="_blank"
          rel="noopener"
        >
          <ArrowUpRight size={18} />
          {!small && "View website"}
        </Link>
      </>
    );
  }
  return (
    <div
      className={`workspace ${cms ? "cms-shell" : "recruitment-app"}${compact ? " compact" : ""}`}
    >
      <a href="#staff-content" className="skip-link">
        Skip to content
      </a>
      <aside className="workspace-rail">{menu(compact)}</aside>
      <dialog
        ref={drawer}
        className="workspace-drawer"
        aria-label="Navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) drawer.current?.close();
        }}
      >
        <div>
          <button
            className="icon-control"
            aria-label="Close navigation"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
          {menu(false)}
        </div>
      </dialog>
      <div className="workspace-body">
        <header className="workspace-bar">
          <button
            className="icon-control rail-switch"
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!compact}
            onClick={() => {
              savePreference("staff-compact", compact ? "0" : "1");
              setCompact(!compact);
            }}
          >
            {compact ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
          <button
            className="icon-control drawer-switch"
            aria-label="Open navigation"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu size={21} />
          </button>
          <nav aria-label="Breadcrumb" className="crumbs">
            <Link href={home}>{heading}</Link>
            {title !== heading && (
              <>
                <ChevronRight size={15} />
                <Link href={target}>{title}</Link>
              </>
            )}
            {target !== path && (
              <>
                <ChevronRight size={15} />
                <span>{path.endsWith("/new") ? "New" : "Details"}</span>
              </>
            )}
          </nav>
          <div className="workspace-tools">
            <button
              className="icon-control new-shortcut"
              aria-label="Quick create"
              onClick={() => quick.current?.showModal()}
            >
              <Plus size={18} />
            </button>
            <dialog
              className="command-dialog"
              ref={quick}
              aria-label="Quick create"
            >
              <div
                className="studio"
                onClick={(e) => {
                  if ((e.target as Element).closest("a"))
                    quick.current?.close();
                }}
              >
                <button onClick={() => quick.current?.close()}>Close</button>
                <h2>Quick create</h2>
                {can("cms:manage") && (
                  <>
                    <Link href="/admin/cms/pages/new">New page</Link>
                    <Link href="/admin/cms/posts/new">New post</Link>
                  </>
                )}
                {can("procurement:create") && (
                  <Link href="/admin/cms/procurement?view=new">
                    New opportunity
                  </Link>
                )}
                {can("recruitment:manage") && (
                  <Link href="/admin/recruitment/jobs/new">New vacancy</Link>
                )}
                {!can("cms:manage") &&
                  !can("procurement:create") &&
                  !can("recruitment:manage") && (
                    <p>Your role has read access.</p>
                  )}
              </div>
            </dialog>
            <button
              className="icon-control review-link"
              aria-label="Notifications"
              onClick={() => alerts.current?.showModal()}
            >
              <Bell size={18} />
              {!!(decisions + (pending || 0)) && (
                <b>{decisions + (pending || 0)}</b>
              )}
            </button>
            <dialog
              ref={alerts}
              className="command-dialog"
              aria-label="Notifications"
            >
              <div
                className="studio"
                onClick={(e) => {
                  if ((e.target as Element).closest("a"))
                    alerts.current?.close();
                }}
              >
                <button onClick={() => alerts.current?.close()}>Close</button>
                <h2>Review queues</h2>
                {can("cms:read") && (
                  <Link href="/admin/cms/library?view=review">
                    Content review queue
                  </Link>
                )}
                {can("procurement:decide") && (
                  <Link href="/admin/procurement/evaluations?status=Proposed">
                    {decisions} procurement decisions
                  </Link>
                )}
                {pending !== undefined && (
                  <Link href="/admin/recruitment/applications?status=IN_REVIEW">
                    {pending} applications in review
                  </Link>
                )}
              </div>
            </dialog>
            <>
              <button
                className="icon-control"
                onClick={() => search.current?.showModal()}
                aria-label="Command search"
                title="Search (Ctrl K)"
              >
                <Search size={18} />
              </button>
              <dialog ref={search} className="command-dialog">
                <div className="studio">
                  <div className="studio-row">
                    <input
                      autoFocus
                      aria-label="Search commands"
                      maxLength={80}
                      placeholder="Find a module or record…"
                      value={query}
                      onChange={(e) => filter(e.target.value)}
                    />
                    <button onClick={() => search.current?.close()}>
                      Close
                    </button>
                  </div>
                  {groups
                    .flatMap((g) => g.keys)
                    .filter((k) =>
                      entries[k][1].toLowerCase().includes(query.toLowerCase()),
                    )
                    .map((k) => (
                      <Link
                        key={k}
                        onClick={() => search.current?.close()}
                        href={entries[k][0]}
                      >
                        {entries[k][1]}
                      </Link>
                    ))}
                  {matches.term === query &&
                    matches.hits.map((m) => (
                      <Link
                        key={m.href}
                        href={m.href}
                        onClick={() => search.current?.close()}
                      >
                        {m.label}
                      </Link>
                    ))}
                  {query && can("procurement:read") && (
                    <Link
                      onClick={() => search.current?.close()}
                      href={
                        "/admin/procurement/opportunities?q=" +
                        encodeURIComponent(query)
                      }
                    >
                      Search procurement notices
                    </Link>
                  )}
                  {query && registerAccess && (
                    <Link
                      onClick={() => search.current?.close()}
                      href={
                        "/admin/procurement/suppliers?q=" +
                        encodeURIComponent(query)
                      }
                    >
                      Search suppliers
                    </Link>
                  )}
                  {query && can("recruitment:read") && (
                    <Link
                      onClick={() => search.current?.close()}
                      href={
                        "/admin/recruitment/applications?q=" +
                        encodeURIComponent(query)
                      }
                    >
                      Search job applications
                    </Link>
                  )}
                  {query && can("cms:read") && (
                    <Link
                      onClick={() => search.current?.close()}
                      href={"/admin/cms/library?q=" + encodeURIComponent(query)}
                    >
                      Search pages for “{query}”
                    </Link>
                  )}
                </div>
              </dialog>
              <select
                aria-label="Website language"
                value={locale}
                onChange={(e) => language(e.target.value)}
              >
                <option value="en">EN</option>
                <option value="sw">SW</option>
                <option value="fr">FR</option>
              </select>
            </>
            <ThemeToggle />
            <details
              ref={profile}
              className="staff-profile"
              onKeyDown={(event) => {
                if (event.key === "Escape" && profile.current) {
                  profile.current.open = false;
                  profile.current.querySelector("summary")?.focus();
                }
              }}
            >
              <summary aria-label="Account menu">
                <span>{name.trim().slice(0, 1).toUpperCase()}</span>
                <ChevronDown size={15} />
              </summary>
              <div>
                <strong>{name}</strong>
                <small>{email}</small>
                <small>{organization}</small>
                {can("cms:settings") && (
                  <Link href="/admin/settings/branding">
                    Appearance settings
                  </Link>
                )}
                <form action={logoutAction}>
                  <button type="submit">
                    <LogOut size={16} />
                    Sign out
                  </button>
                </form>
              </div>
            </details>
          </div>
        </header>
        <main
          id="staff-content"
          tabIndex={-1}
          className={cms ? "cms-content" : "recruitment-content"}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
