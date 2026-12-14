import { ArrowRight, BookOpen, Check, Clock, FolderGit2, LayoutDashboard, MessageSquare, Route, Search } from "lucide-react";
import { LogoMark } from "@/components/app-shell";
import { CourseIcon } from "@/components/course-icon";
import { Button, ProgressBar, cn } from "@/components/ui";
import { courseNumber } from "@/data/courses";
import { courses } from "@/lib/curriculum";
import { facts, fmt, hoursFor, preview } from "./facts";

/** Full-bleed ink hero: headline, calls to action and a product preview built from real UI. */
export function Hero() {
  const checks = ["Free, no account needed", `${facts.sprintWeeks}-week sprint, or the full ${fmt(facts.hours)} h program`, "Progress saved in your browser"];
  return (
    <section aria-labelledby="hero-title" className="ink-lines bg-ink text-ink-fg [--focus:var(--ink-fg)]">
      <div className="mx-auto grid max-w-[1180px] gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:px-10 lg:py-20">
        <div className="min-w-0">
          <p className="eyebrow !text-ink-muted">Free career track</p>
          <h1 id="hero-title" className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Become an <span className="text-accent">applied AI engineer</span>, one project at a time.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
            A project-based path from Python to job offers in about {facts.sprintMonths} months. Learn from hand-picked resources, practice with short exercises, ship {facts.sprintProjects} portfolio
            projects and rehearse every interview round. Want depth? The full program goes further.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/dashboard" size="lg">
              Start learning <ArrowRight size={18} aria-hidden />
            </Button>
            <Button href="/courses" variant="inverse" size="lg">
              Browse courses
            </Button>
          </div>
          <ul className="mt-8 flex flex-col gap-2.5 text-[15px] text-ink-fg sm:flex-row sm:flex-wrap sm:gap-x-6">
            {checks.map((t) => (
              <li key={t} className="inline-flex items-center gap-2">
                <Check size={17} strokeWidth={2.6} className="shrink-0 text-ink-muted" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <ProductPreview />
      </div>
    </section>
  );
}

const pad2 = (n: number) => String(n).padStart(2, "0");
const sideIcons = [LayoutDashboard, Route, BookOpen, MessageSquare, FolderGit2];
const tabs = ["Home", "Learn", "Practice", "Build"];

/**
 * A static "screenshot" of the app on day one: top bar, ink sidebar, the continue card for course 0,
 * its first real resources and the next courses. Uses the app's own surface tokens, so it follows the theme.
 */
function ProductPreview() {
  const { course, nextUp, totalItems } = preview;
  const done = 1;
  const next = courses.slice(1, 3);
  return (
    <div aria-hidden className="mx-auto w-full max-w-[560px] min-w-0 select-none lg:mr-0">
      <div className="overflow-hidden rounded-lg border border-white/15 bg-bg text-fg shadow-lift">
        {/* Top bar */}
        <div className="flex h-11 items-center gap-3 border-b border-line bg-surface px-3">
          <span className="flex items-center gap-1.5 text-[13px] font-extrabold tracking-[-0.02em]">
            <LogoMark size={20} />
            <span className="hidden min-[400px]:inline">
              applied<span className="text-accent-text">ai</span>path
            </span>
          </span>
          <span className="hidden items-center gap-0.5 rounded-md bg-surface-2 p-0.5 sm:flex">
            {tabs.map((t, i) => (
              <span key={t} className={cn("rounded px-2 py-0.5 text-[11px] font-semibold", i === 0 ? "bg-ink text-ink-fg" : "text-fg")}>
                {t}
              </span>
            ))}
          </span>
          <span className="ml-auto hidden h-7 w-28 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-[11px] text-muted md:flex">
            <Search size={12} /> Search
          </span>
          <span className="ml-auto grid size-7 place-items-center rounded-full bg-ink text-[10px] font-extrabold text-ink-fg md:ml-0">L1</span>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <div className="hidden w-12 shrink-0 flex-col items-center gap-1.5 bg-ink py-3 sm:flex">
            {sideIcons.map((Icon, i) => (
              <span key={i} className={cn("relative grid size-8 place-items-center rounded-md", i === 0 ? "bg-ink-2 text-ink-fg" : "text-ink-muted")}>
                {i === 0 && <span className="absolute inset-y-1.5 -left-2 w-[3px] rounded-r bg-accent" />}
                <Icon size={15} />
              </span>
            ))}
          </div>

          {/* Main */}
          <div className="min-w-0 flex-1 space-y-3 p-3 sm:p-4">
            <div className="rounded-lg bg-ink p-4 text-ink-fg">
              <div className="flex items-start gap-3">
                <CourseIcon course={course} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="eyebrow !text-[10px] !leading-3 !text-ink-muted">Continue learning · Course {pad2(courseNumber(course))}</div>
                  <div className="mt-1 truncate text-[15px] font-bold tracking-tight">{course.t}</div>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={11} /> {facts.firstCourseHours} h
                    </span>
                    <span>{course.level}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <ProgressBar value={done / totalItems} height={6} track="rgba(255,255,255,.12)" className="flex-1" />
                <span className="text-[11px] font-semibold tabular-nums">
                  {done}/{totalItems}
                </span>
                <span className="rounded-md bg-ink-2 px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ring-white/10">Continue</span>
              </div>
            </div>

            <div className="rounded-lg border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line px-3 py-2">
                <span className="eyebrow !text-[10px] !leading-3">Next up</span>
                <span className="text-[11px] text-muted">Resources</span>
              </div>
              <ul className="divide-y divide-line">
                {nextUp.map((r, i) => (
                  <li key={r.title} className="flex items-center gap-2.5 px-3 py-2">
                    <span className={cn("grid size-4 shrink-0 place-items-center rounded-[4px]", i < done ? "bg-ok text-surface" : "border-[1.5px] border-line-strong")}>
                      {i < done && <Check size={11} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-[12px] font-semibold", i < done && "text-muted line-through")}>{r.title}</span>
                      <span className="block truncate text-[11px] text-muted">
                        {r.source} · {r.minutes} min
                      </span>
                    </span>
                    <span className="shrink-0 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold text-muted">+{r.xp} XP</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden grid-cols-2 gap-3 min-[400px]:grid">
              {next.map((c) => (
                <div key={c.id} className="min-w-0 rounded-lg border border-line bg-surface p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="eyebrow !text-[10px] !leading-3">Course {pad2(courseNumber(c))}</span>
                    <CourseIcon course={c} size={22} />
                  </div>
                  <div className="mt-1 truncate text-[12px] font-bold">{c.s}</div>
                  <div className="mt-1 text-[11px] text-muted">
                    {c.level} · {hoursFor(c)} h
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
