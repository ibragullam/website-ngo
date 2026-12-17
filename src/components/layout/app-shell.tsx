"use client";

import {
  CircleHelp,
  FolderKanban,
  HeartHandshake,
  LayoutDashboard,
  Menu,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const upcomingModules = [
  { label: "Projects", icon: FolderKanban },
  { label: "People", icon: Users },
  { label: "Finance", icon: WalletCards },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {mobileMenuOpen && (
        <button
          aria-label="Close navigation menu"
          className="fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-sidebar-border bg-sidebar px-4 transition-transform duration-200 lg:translate-x-0",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-sidebar-border px-2">
          <Link
            aria-label="NGO home"
            className="flex items-center gap-3"
            href="/"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <HeartHandshake aria-hidden="true" className="size-5" />
            </span>
            <span>
              <span className="block text-[15px] font-semibold tracking-tight">
                ngo<span className="text-primary">.</span>
              </span>
              <span className="block text-[11px] text-muted-foreground">
                IMPACT WORKSPACE
              </span>
            </span>
          </Link>
          <Button
            aria-label="Close navigation menu"
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            size="icon"
            variant="ghost"
          >
            <X aria-hidden="true" />
          </Button>
        </div>

        <div className="border-b border-sidebar-border py-4">
          <div className="flex w-full items-center gap-3 rounded-xl p-2">
            <span className="grid size-9 place-items-center rounded-lg border border-sidebar-border bg-card text-xs font-semibold text-primary">
              NGO
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                Organization
              </span>
              <span className="block text-xs text-muted-foreground">
                Workspace setup
              </span>
            </span>
          </div>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-6 py-6">
          <div>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Workspace
            </p>
            <Link
              aria-current={pathname === "/" ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                pathname === "/"
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground hover:bg-sidebar-accent",
              )}
              href="/"
              onClick={() => setMobileMenuOpen(false)}
            >
              <LayoutDashboard aria-hidden="true" className="size-[17px]" />
              Overview
            </Link>
          </div>

          <div>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Modules
            </p>
            <div className="space-y-1">
              {upcomingModules.map(({ label, icon: Icon }) => (
                <div
                  aria-disabled="true"
                  className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground/75"
                  key={label}
                  title={`${label} module is planned for a later phase`}
                >
                  <Icon aria-hidden="true" className="size-[17px]" />
                  <span>{label}</span>
                  <span className="ml-auto rounded-md border border-sidebar-border px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide">
                    Soon
                  </span>
                </div>
              ))}
            </div>
          </div>
        </nav>

        <div className="mb-3 rounded-2xl border border-sidebar-border bg-card p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <CircleHelp aria-hidden="true" className="size-4" />
            </span>
            <div>
              <p className="text-xs font-semibold">Building your workspace</p>
              <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
                Set up your database to prepare for the next implementation
                phase.
              </p>
            </div>
          </div>
        </div>

        <div className="flex h-[62px] items-center justify-between border-t border-sidebar-border px-2">
          <span className="text-[11px] text-muted-foreground">Foundation v0.1</span>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-border/80 bg-background/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <Button
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
              size="icon"
              variant="ghost"
            >
              <Menu aria-hidden="true" />
            </Button>
            <div>
              <p className="text-xs text-muted-foreground">Workspace</p>
              <h1 className="text-sm font-semibold tracking-tight">Overview</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground sm:flex">
              <span className="size-1.5 rounded-full bg-amber-500" />
              Setup in progress
            </span>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
