"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Files,
  Mail,
  CalendarDays,
  Bookmark,
  FolderOpen,
  UserRound,
  Settings,
  LifeBuoy,
  LogOut,
  PanelLeft,
  Menu,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteBrandLogo } from "@/components/site/site-brand-logo";
import { candidateSignOut } from "../dashboard/actions";

const items = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["/en/work-with-us/careers", "Find jobs", BriefcaseBusiness],
  ["applications", "My applications", Files],
  ["inbox", "Inbox", Mail],
  ["interviews", "Interviews", CalendarDays],
  ["saved-jobs", "Saved jobs", Bookmark],
  ["documents", "My documents", FolderOpen],
  ["profile", "My profile", UserRound],
  ["settings", "Settings", Settings],
  ["help", "Help & support", LifeBuoy],
] as const;

export function Shell({
  section,
  name,
  unread,
  children,
}: {
  section: string;
  name: string;
  unread: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [mini, setMini] = useState(false);
  const [count, setCount] = useState(unread);
  useEffect(() => {
    let live = true;
    const tick = () =>
      fetch("/api/candidate/unread", { cache: "no-store" })
        .then(async (r) => {
          if (r.ok) {
            const n = await r.json();
            if (live) setCount(n);
          }
        })
        .catch(() => {});
    const timer = setInterval(tick, 30000);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", esc);
    return () => {
      live = false;
      clearInterval(timer);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <div className={"cp" + (mini ? " mini" : "") + (open ? " drawer" : "")}>
      {open && (
        <button
          className="cp-shade"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside>
        <div className="cp-row">
          <Link href="/en" aria-label="Home">
            <SiteBrandLogo className="cp-logo" />
          </Link>
          <button
            className="cp-mobile"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
          <button
            className="cp-fold"
            aria-label="Toggle sidebar"
            onClick={() => setMini(!mini)}
          >
            <PanelLeft />
          </button>
        </div>
        <nav>
          {items.map(([path, label, Icon]) => (
            <Link
              key={path}
              title={label}
              aria-label={label}
              aria-current={path === section ? "page" : undefined}
              href={path.startsWith("/") ? path : "/candidate/" + path}
              onClick={() => setOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {path === "inbox" && count > 0 && (
                <b aria-live="polite">{count}</b>
              )}
            </Link>
          ))}
        </nav>
        <form action={candidateSignOut}>
          <button title="Sign out">
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </form>
      </aside>
      <main>
        <header>
          <button
            className="cp-mobile"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-label="Open navigation"
          >
            <Menu />
          </button>
          <strong>Candidate portal</strong>
          <ThemeToggle locale="en" />
          <Link className="cp-avatar" href="/candidate/profile" title={name}>
            {name
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")}
          </Link>
        </header>
        <div className="cp-body">{children}</div>
      </main>
    </div>
  );
}
