"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BookOpen, Flame, FolderGit2, LayoutDashboard, Library, Menu, MessageSquare, Moon, Network, Play, Route, Sun, X, Zap } from "lucide-react";
import { brand } from "@/data/content";
import { currentCourse, levelFromXp, streak, totalXp } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { Button, ProgressBar, cn } from "./ui";

export const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/track", label: "Career track", icon: Route },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/practice", label: "Interview practice", icon: MessageSquare },
  { href: "/system-design", label: "System design", icon: Network },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/resources", label: "Resources", icon: Library },
];

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 font-bold tracking-tight", className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-brand text-brand-ink" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20 L12 4 L20 20" />
          <path d="M8 13 h8" />
        </svg>
      </span>
      <span className={light ? "text-white" : ""}>{brand.name}</span>
    </Link>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const toggle = () => {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("aap-theme", dark ? "dark" : "light");
    } catch {}
  };
  return (
    <button type="button" onClick={toggle} aria-label="Switch light or dark theme" className={cn("grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg", className)}>
      <Moon size={18} className="dark:hidden" />
      <Sun size={18} className="hidden dark:block" />
    </button>
  );
}

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const s = useProgress();
  const xp = totalXp(s);
  const lv = levelFromXp(xp);
  return (
    <div className="flex h-full flex-col bg-side px-3 py-5 text-side-fg">
      <Logo light className="px-2" />
      <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path === href || path.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn("flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors", active ? "bg-side-active text-white" : "hover:bg-side-active/60 hover:text-white")}
            >
              <Icon size={18} className={active ? "text-brand" : ""} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-2xl bg-side-active p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-white">Level {lv.level}</span>
          <span className="tabular-nums">{xp.toLocaleString("en-US")} XP</span>
        </div>
        <ProgressBar value={lv.intoLevel / lv.levelSize} color="var(--brand)" className="mt-2 !bg-white/10" height={6} />
        <p className="mt-2 text-xs">{(lv.levelSize - lv.intoLevel).toLocaleString("en-US")} XP to level {lv.level + 1}</p>
      </div>
    </div>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const s = useProgress();
  const cur = currentCourse(s);
  const st = streak(s.xpLog);
  const xp = totalXp(s);
  return (
    <div className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onMenu} className="grid size-10 place-items-center rounded-xl hover:bg-surface-2 lg:hidden" aria-label="Open menu">
        <Menu size={20} />
      </button>
      <Logo className="lg:hidden" />
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <span className="hidden items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-sm font-semibold sm:inline-flex" title="Daily streak">
          <Flame size={16} className={st > 0 ? "text-orange-500" : "text-muted"} /> {st} day{st === 1 ? "" : "s"}
        </span>
        <span className="hidden items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-sm font-semibold tabular-nums sm:inline-flex" title="Total XP">
          <Zap size={16} className="text-yellow-500" /> {xp.toLocaleString("en-US")}
        </span>
        <ThemeToggle />
        {cur && (
          <Button href={`/courses/${cur.slug}`} size="sm" className="ml-1">
            <Play size={14} /> <span className="hidden sm:inline">Continue</span>
          </Button>
        )}
      </div>
    </div>
  );
}

/** Sidebar + top bar layout for every learning page. */
export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <SideNav />
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            <SideNav onNavigate={() => setOpen(false)} />
            <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-5 grid size-10 place-items-center rounded-xl text-white/80 hover:bg-white/10" aria-label="Close menu">
              <X size={20} />
            </button>
          </div>
        </div>
      )}
      <TopBar onMenu={() => setOpen(true)} />
      <main key={path}>{children}</main>
    </div>
  );
}
