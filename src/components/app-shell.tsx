"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { BookOpen, Flame, FolderGit2, LayoutDashboard, Library, Menu, MessageSquare, Moon, Network, Route, Search, Sun, X, Zap } from "lucide-react";
import { brand } from "@/data/content";
import { courseNumber } from "@/data/courses";
import { courseProgress, currentCourse, levelFromXp, streak, totalXp } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { CourseIcon } from "./course-icon";
import { ProgressBar, cn } from "./ui";

/** Sidebar navigation, grouped like a learning platform (Learn / Practice / Apply). */
export const navGroups = [
  { label: null, items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    label: "Learn",
    items: [
      { href: "/track", label: "Career track", icon: Route },
      { href: "/courses", label: "Courses", icon: BookOpen },
    ],
  },
  {
    label: "Practice",
    items: [
      { href: "/practice", label: "Interview practice", icon: MessageSquare },
      { href: "/system-design", label: "System design", icon: Network },
    ],
  },
  {
    label: "Apply",
    items: [
      { href: "/projects", label: "Projects", icon: FolderGit2 },
      { href: "/resources", label: "Resources", icon: Library },
    ],
  },
];
export const nav = navGroups.flatMap((g) => g.items);

/** Top-bar tabs. Each tab is active for a set of route prefixes. */
const tabs = [
  { href: "/dashboard", label: "Home", match: ["/dashboard"] },
  { href: "/courses", label: "Learn", match: ["/courses", "/track"] },
  { href: "/practice", label: "Practice", match: ["/practice", "/system-design"] },
  { href: "/projects", label: "Build", match: ["/projects", "/resources"] },
];

const isActive = (path: string, href: string) => path === href || path.startsWith(href + "/");

/**
 * Brand mark: a stepped route from a start node up to a tangerine destination node.
 * No background tile; it takes the current text colour so it works on paper, navy and ink.
 */
export function LogoMark({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path d="M6 27 V19.5 a3.5 3.5 0 0 1 3.5 -3.5 H19 a3.5 3.5 0 0 0 3.5 -3.5 V8.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="6" cy="27" r="2.6" fill="currentColor" />
      <circle cx="22.5" cy="7" r="5" fill="var(--accent)" />
      <circle cx="22.5" cy="7" r="1.9" fill="var(--accent-ink)" />
    </svg>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" aria-label={`${brand.name} home`} className={cn("flex items-center gap-2 text-[18px] font-extrabold tracking-[-0.02em]", light ? "text-ink-fg" : "text-fg", className)}>
      <LogoMark />
      <span>
        applied<span className={light ? "text-accent" : "text-accent-text"}>ai</span>path
      </span>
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
    <button type="button" onClick={toggle} aria-label="Switch light or dark theme" className={cn("grid size-10 place-items-center rounded-md text-fg hover:bg-surface-2", className)}>
      <Moon size={19} className="dark:hidden" />
      <Sun size={19} className="hidden dark:block" />
    </button>
  );
}

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const s = useProgress();
  const xp = totalXp(s);
  const lv = levelFromXp(xp);
  const cur = currentCourse(s);
  const cp = cur ? courseProgress(cur, s) : null;
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-ink px-3 pb-4 pt-5 text-ink-muted">
      <nav className="flex flex-col" aria-label="Main">
        {navGroups.map((g, gi) => (
          <div key={gi} className={cn(gi > 0 && "mt-5 border-t border-white/10 pt-4")}>
            {g.label && <div className="eyebrow mb-2 px-3 !text-ink-muted/80">{g.label}</div>}
            <div className="flex flex-col gap-0.5">
              {g.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(path, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-11 items-center gap-3 rounded-md px-3 text-[15px] font-semibold transition-colors",
                      active ? "bg-ink-2 text-ink-fg" : "hover:bg-ink-2/60 hover:text-ink-fg",
                    )}
                  >
                    {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-accent" aria-hidden />}
                    <Icon size={19} strokeWidth={2} className={active ? "text-accent" : ""} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        {cur && cp && (
          <Link href={`/courses/${cur.slug}`} onClick={onNavigate} className="block rounded-lg bg-ink-2 p-3 ring-1 ring-inset ring-white/5 transition-colors hover:bg-ink-3">
            <div className="flex items-center gap-3">
              <CourseIcon course={cur} size={34} />
              <div className="min-w-0">
                <div className="eyebrow !text-[11px] !text-ink-muted">Course {courseNumber(cur)}</div>
                <div className="truncate text-sm font-semibold text-ink-fg">{cur.t}</div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <ProgressBar value={cp.pct} height={6} track="rgba(255,255,255,.12)" className="flex-1" />
              <span className="text-xs font-semibold tabular-nums text-ink-fg">{Math.round(cp.pct * 100)}%</span>
            </div>
          </Link>
        )}
        <div className="px-1">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-ink-fg">Level {lv.level}</span>
            <span className="tabular-nums">{xp.toLocaleString("en-US")} XP</span>
          </div>
          <ProgressBar value={lv.intoLevel / lv.levelSize} color="var(--ok)" track="rgba(255,255,255,.12)" className="mt-1.5" height={4} />
        </div>
      </div>
    </div>
  );
}

function SearchBox() {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/courses?q=${encodeURIComponent(q.trim())}` : "/courses");
    ref.current?.blur();
  };
  return (
    <form role="search" onSubmit={submit} className="relative hidden w-full max-w-[360px] md:block">
      <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
      <input
        ref={ref}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        type="search"
        placeholder="Search courses and skills"
        aria-label="Search courses and skills"
        className="h-11 w-full rounded-full border-[1.5px] border-line bg-surface pl-10 pr-14 text-[15px] placeholder:text-muted focus:border-fg focus:outline-none"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-surface-2 px-1.5 py-0.5 font-sans text-xs font-semibold text-muted">⌘K</kbd>
    </form>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const path = usePathname();
  const s = useProgress();
  const st = streak(s.xpLog);
  const xp = totalXp(s);
  const lv = levelFromXp(xp);
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-surface px-3 sm:px-5">
      <button type="button" onClick={onMenu} className="grid size-10 place-items-center rounded-md hover:bg-surface-2 lg:hidden" aria-label="Open menu">
        <Menu size={21} />
      </button>
      <Logo className="mr-1 lg:w-[220px]" />
      <nav aria-label="Sections" className="hidden items-center gap-1 rounded-lg bg-surface-2 p-1 xl:flex">
        {tabs.map((t) => {
          const active = t.match.some((m) => isActive(path, m));
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={cn("rounded-md px-4 py-2 text-[15px] font-semibold transition-colors", active ? "bg-ink text-ink-fg" : "text-fg hover:bg-surface-3")}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-1 justify-center px-2">
        <SearchBox />
      </div>
      <div className="flex items-center gap-1 sm:gap-1.5">
        <span className="hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-[15px] font-bold tabular-nums sm:inline-flex" title="Daily streak">
          <Flame size={18} className={st > 0 ? "text-accent" : "text-muted"} fill={st > 0 ? "currentColor" : "none"} />
          {st}
          <span className="sr-only"> day streak</span>
        </span>
        <span className="hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-[15px] font-bold tabular-nums sm:inline-flex" title="Total XP">
          <Zap size={18} className="text-link" fill="currentColor" />
          {xp.toLocaleString("en-US")}
          <span className="sr-only"> XP</span>
        </span>
        <ThemeToggle />
        <Link href="/dashboard" className="ml-1 grid size-10 place-items-center rounded-full bg-ink text-[13px] font-extrabold text-ink-fg ring-2 ring-accent ring-offset-2 ring-offset-surface" title={`Level ${lv.level}`} aria-label={`Level ${lv.level}, open dashboard`}>
          L{lv.level}
        </Link>
      </div>
    </header>
  );
}

/** Top bar + grouped ink sidebar for every learning page. */
export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  return (
    <div className="min-h-screen">
      <TopBar onMenu={() => setOpen(true)} />
      <aside className="fixed bottom-0 left-0 top-16 z-30 hidden w-[248px] lg:block">
        <SideNav />
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-ink/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-ink shadow-lift">
            <div className="flex h-16 items-center justify-between px-4">
              <Logo light />
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-md text-ink-fg hover:bg-ink-2" aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <SideNav onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
      <main key={path} className="lg:pl-[248px]">
        {children}
      </main>
    </div>
  );
}
