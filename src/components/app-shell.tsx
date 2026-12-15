"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode, type RefObject } from "react";
import { BookOpen, ChartGantt, Flame, FolderGit2, LayoutDashboard, Library, Menu, MessageSquare, Moon, Network, Route, Search, Sun, X, Zap } from "lucide-react";
import { brand } from "@/data/content";
import { courseNumber } from "@/data/courses";
import { courseProgress, currentCourse, levelFromXp, streak, totalXp } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { CourseIcon } from "./course-icon";
import { useHydrated } from "./track/hooks";
import { ProgressBar, cn } from "./ui";

/** Sidebar navigation, grouped like a learning platform (Learn / Practice / Apply). */
export const navGroups = [
  { label: null, items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    label: "Learn",
    items: [
      { href: "/track", label: "Career track", icon: Route },
      { href: "/track#timeline", label: "Timeline", icon: ChartGantt },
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

/** Top-bar tabs. Each tab is active for a set of route prefixes. */
const tabs = [
  { href: "/dashboard", label: "Home", match: ["/dashboard"] },
  { href: "/courses", label: "Learn", match: ["/courses", "/track"] },
  { href: "/practice", label: "Practice", match: ["/practice", "/system-design"] },
  { href: "/projects", label: "Build", match: ["/projects", "/resources"] },
];

const isActive = (path: string, href: string) => path === href || path.startsWith(href + "/");
/** aria-current: "page" on the link to this exact page, "true" on a section link that only contains it. */
const current = (path: string, href: string, active: boolean) => (path === href ? "page" : active ? "true" : undefined);

const noopSubscribe = () => () => {};

/**
 * Brand mark: a stepped route from a start node up to a blue destination node.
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

/* Theme: the inline script in app/layout.tsx sets .dark before first paint with the same rule as `follow` below. */
const THEME_KEY = "aap-theme";

function savedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}
const isDark = () => document.documentElement.classList.contains("dark");
const setDark = (dark: boolean) => document.documentElement.classList.toggle("dark", dark);

/** Re-renders on any theme change, and keeps the page in step with the system setting (while nothing is saved) and with other tabs. */
function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const system = matchMedia("(prefers-color-scheme: dark)");
  const follow = () => {
    const t = savedTheme();
    setDark(t === "dark" || (t !== "light" && system.matches));
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY || e.key === null) follow();
  };
  system.addEventListener("change", follow);
  window.addEventListener("storage", onStorage);
  return () => {
    observer.disconnect();
    system.removeEventListener("change", follow);
    window.removeEventListener("storage", onStorage);
  };
}

export function ThemeToggle({ className }: { className?: string }) {
  // The server can't know the theme; the icons switch with CSS, so only the pressed state waits for hydration.
  const dark = useSyncExternalStore(subscribeTheme, isDark, () => false);
  const toggle = () => {
    const next = !isDark();
    setDark(next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      title={dark ? "Switch to the light theme" : "Switch to the dark theme"}
      className={cn("grid size-10 place-items-center rounded-md text-fg hover:bg-surface-2", className)}
    >
      <Moon size={19} className="dark:hidden" />
      <Sun size={19} className="hidden dark:block" />
    </button>
  );
}

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const s = useProgress();
  const hydrated = useHydrated();
  const xp = totalXp(s);
  const lv = levelFromXp(xp);
  const cur = currentCourse(s);
  const cp = cur ? courseProgress(cur, s) : null;
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-ink px-3 pb-4 pt-5 text-ink-muted [--focus:var(--ink-fg)]">
      <nav className="flex flex-col" aria-label="Main">
        {navGroups.map((g, gi) => (
          <div key={g.label ?? "home"} className={cn(gi > 0 && "mt-5 border-t border-white/10 pt-4")}>
            {g.label && <div className="eyebrow mb-2 px-3 !text-ink-muted/80">{g.label}</div>}
            <div className="flex flex-col gap-0.5">
              {g.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(path, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => {
                      onNavigate?.();
                      // next/link ignores a click on the hash already in the URL. Wait for the drawer to close and unlock scrolling.
                      const [page, id] = href.split("#");
                      if (id && page === path) setTimeout(() => document.getElementById(id)?.scrollIntoView(), 50);
                    }}
                    aria-current={current(path, href, active)}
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

      {/* Progress lives in this browser only: hold the space until it's read instead of flashing a new learner's numbers. */}
      <div className={cn("mt-auto space-y-3 pt-6", !hydrated && "invisible")}>
        {cur && cp && (
          <Link href={`/courses/${cur.slug}`} onClick={onNavigate} className="block rounded-lg bg-ink-2 p-3 ring-1 ring-inset ring-white/5 transition-colors hover:bg-ink-3">
            <div className="flex items-center gap-3">
              <CourseIcon course={cur} size={34} />
              <div className="min-w-0">
                <div className="eyebrow !text-[11px] !text-ink-muted">Course {String(courseNumber(cur)).padStart(2, "0")}</div>
                <div className="truncate text-sm font-semibold text-ink-fg">{cur.t}</div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <ProgressBar value={cp.pct} height={6} track="rgba(255,255,255,.12)" className="flex-1" label="Course progress" />
              <span className="text-xs font-semibold tabular-nums text-ink-fg">{Math.round(cp.pct * 100)}%</span>
            </div>
          </Link>
        )}
        <div className="px-1">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-ink-fg">Level {lv.level}</span>
            <span className="tabular-nums">{xp.toLocaleString("en-US")} XP</span>
          </div>
          <ProgressBar value={lv.intoLevel / lv.levelSize} color="var(--ok)" track="rgba(255,255,255,.12)" className="mt-1.5" height={4} label={`Progress to level ${lv.level + 1}`} />
        </div>
      </div>
    </div>
  );
}

const isApple = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
const TEXT_INPUT = /^(text|search|email|url|tel|password|number|date|time|datetime-local|month|week)$/;

/** True when a keystroke is going into a field the learner is typing in. */
function isTypingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return true;
  return el instanceof HTMLInputElement && TEXT_INPUT.test(el.type);
}

function SearchBox() {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const apple = useSyncExternalStore(noopSubscribe, isApple, () => true);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // e.key can be missing on synthetic keydowns (Chrome autofill).
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.key?.toLowerCase() !== "k") return;
      const input = ref.current;
      // Skip below md (the box is display:none) and never take ⌘K from another field being typed in.
      if (!input || !input.offsetParent || (e.target !== input && isTypingTarget(e.target))) return;
      e.preventDefault();
      input.focus();
      input.select();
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
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          if (q) setQ("");
          else e.currentTarget.blur();
        }}
        type="search"
        placeholder="Search courses and skills"
        aria-label="Search courses and skills"
        aria-keyshortcuts={apple ? "Meta+K" : "Control+K"}
        className="h-11 w-full rounded-full border-[1.5px] border-line bg-surface pl-10 pr-16 text-[15px] placeholder:text-muted focus:border-fg"
      />
      {!q && (
        <kbd aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-surface-2 px-1.5 py-0.5 font-sans text-xs font-semibold text-muted">
          {apple ? "⌘K" : "Ctrl K"}
        </kbd>
      )}
    </form>
  );
}

function TopBar({ menuOpen, onMenu, menuRef, drawerId }: { menuOpen: boolean; onMenu: () => void; menuRef: RefObject<HTMLButtonElement | null>; drawerId: string }) {
  const path = usePathname();
  const s = useProgress();
  const hydrated = useHydrated();
  // streak() reads the clock, so it waits for the browser like the stored progress does.
  const st = hydrated ? streak(s.xpLog) : 0;
  const xp = totalXp(s);
  const lv = levelFromXp(xp);
  const chip = cn("hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-[15px] font-bold tabular-nums sm:inline-flex", !hydrated && "invisible");
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-line bg-surface px-3 sm:gap-3 sm:px-5 print:hidden">
      <button
        ref={menuRef}
        type="button"
        onClick={onMenu}
        className="grid size-10 place-items-center rounded-md hover:bg-surface-2 lg:hidden"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        aria-controls={menuOpen ? drawerId : undefined}
      >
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
              aria-current={current(path, t.href, active)}
              className={cn("rounded-md px-4 py-2 text-[15px] font-semibold transition-colors", active ? "bg-ink text-ink-fg" : "text-fg hover:bg-surface-3")}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-1 justify-center md:px-2">
        <SearchBox />
      </div>
      <div className="flex items-center gap-1 sm:gap-1.5">
        <span className={chip} title="Daily streak">
          <Flame size={18} className={st > 0 ? "text-accent" : "text-muted"} fill={st > 0 ? "currentColor" : "none"} />
          {st}
          <span className="sr-only"> day streak</span>
        </span>
        <span className={chip} title="Total XP">
          <Zap size={18} className="text-link" fill="currentColor" />
          {xp.toLocaleString("en-US")}
          <span className="sr-only"> XP</span>
        </span>
        <ThemeToggle />
        {/* Outline offset clears the accent ring, which is nearly the same blue as the focus ring. */}
        <Link
          href="/dashboard"
          className="grid size-10 place-items-center rounded-full bg-ink text-[13px] font-extrabold text-ink-fg ring-2 ring-accent ring-offset-2 ring-offset-surface focus-visible:outline-offset-[5px] sm:ml-1"
          title={hydrated ? `Level ${lv.level}` : undefined}
          aria-label={hydrated ? `Level ${lv.level}, open dashboard` : "Open dashboard"}
        >
          {hydrated && `L${lv.level}`}
        </Link>
      </div>
    </header>
  );
}

/** Top bar + grouped ink sidebar for every learning page, with a modal drawer for the sidebar below lg. */
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  // The drawer belongs to the page it was opened on, so any navigation (a link, back/forward) closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const close = () => setOpenAt(null);
  const drawerId = useId();
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const body = document.body;
    const overflow = body.style.overflow;
    body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAt(null);
    };
    // The drawer is lg:hidden, so growing the window past lg would leave an invisible, scroll-locked drawer.
    const wide = matchMedia("(min-width: 1024px)");
    const onWide = () => {
      if (wide.matches) setOpenAt(null);
    };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      // Focus was in the drawer, which is gone: return it to the button that opened it.
      menu?.focus();
    };
  }, [open]);

  return (
    <div className="min-h-screen">
      {/* inert while the drawer is open: keeps Tab and screen readers inside the dialog. */}
      <div inert={open}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:inline-flex focus:h-10 focus:items-center focus:rounded-md focus:bg-ink focus:px-4 focus:font-semibold focus:text-ink-fg"
        >
          Skip to content
        </a>
        <TopBar menuOpen={open} onMenu={() => setOpenAt(path)} menuRef={menuRef} drawerId={drawerId} />
        <aside className="fixed bottom-0 left-0 top-16 z-30 hidden w-[248px] lg:block print:hidden">
          <SideNav />
        </aside>
        <main id="main" key={path} className="lg:pl-[248px] print:pl-0">
          {children}
        </main>
      </div>
      {open && (
        <div id={drawerId} className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" tabIndex={-1} aria-hidden className="absolute inset-0 bg-ink/60" onClick={close} />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-ink shadow-lift [--focus:var(--ink-fg)]">
            <div className="flex h-16 items-center justify-between px-4">
              <Logo light />
              <button ref={closeRef} type="button" onClick={close} className="grid size-10 place-items-center rounded-md text-ink-fg hover:bg-ink-2" aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <SideNav onNavigate={close} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
