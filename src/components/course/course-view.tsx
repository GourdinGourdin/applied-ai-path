"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarRange,
  ChevronRight,
  Clock,
  Hammer,
  Hourglass,
  Lightbulb,
  ListChecks,
  MessageSquare,
  Play,
  RotateCcw,
  Settings2,
  Zap,
} from "lucide-react";
import { courseBySlug, courseNumber, courses } from "@/data/courses";
import type { Background, Course } from "@/data/types";
import { CourseIcon, iconMap } from "@/components/course-icon";
import { Button, Card, LevelBadge, Page, ProgressRing, cn } from "@/components/ui";
import { courseHours, courseProgress, fmtDate, fmtH, hv, timeline } from "@/lib/curriculum";
import { useProgress, type ProgressState } from "@/lib/progress";
import { CompletionCard } from "./certificate";
import { bgLabel, fmtNum, fmtWeeks, scrollToEl, tint, useHydrated } from "./helpers";
import { Syllabus, chapterButtonId, chapterDomId, chapterStats } from "./syllabus";

type Hours = ReturnType<typeof courseHours>;
type Progress = ReturnType<typeof courseProgress>;

/** The whole /courses/[slug] page body. Reads progress, so it is a client component. */
export function CourseView({ slug }: { slug: string }) {
  const course = courseBySlug(slug);
  if (!course) return null;
  return <CourseBody course={course} />;
}

function CourseBody({ course }: { course: Course }) {
  const s = useProgress();
  const hydrated = useHydrated();
  const bg = s.prefs.bg;
  const h = courseHours(course, bg);
  const p = courseProgress(course, s);
  const stats = chapterStats(course, bg, s.done);
  const firstIncomplete = stats.find((c) => !c.complete)?.key ?? null;

  const n = courseNumber(course);
  const prev = courses[n - 1];
  const next = courses[n + 1];

  // Accordion: the first incomplete chapter starts open. Its key is frozen once the real
  // progress is known, so finishing a chapter doesn't collapse it under the learner's cursor.
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [frozen, setFrozen] = useState<{ key: string | null } | null>(null);
  if (hydrated && frozen === null) setFrozen({ key: firstIncomplete });
  const defaultOpen = frozen ? frozen.key : firstIncomplete;
  const isOpen = (key: string) => overrides[key] ?? key === defaultOpen;
  const toggle = (key: string) => setOverrides((o) => ({ ...o, [key]: !isOpen(key) }));
  const setAll = (open: boolean) => setOverrides(Object.fromEntries(stats.map((c) => [c.key, open])));

  const openAndScroll = (key: string) => {
    setOverrides((o) => ({ ...o, [key]: true }));
    requestAnimationFrame(() => {
      scrollToEl(document.getElementById(chapterDomId(key)));
      document.getElementById(chapterButtonId(key))?.focus({ preventScroll: true });
    });
  };
  const start = () => {
    if (p.finished || !firstIncomplete) {
      scrollToEl(document.getElementById("syllabus"));
      return;
    }
    openAndScroll(firstIncomplete);
  };

  const completedAt = p.finished ? Math.max(0, ...course.exit.map((_, i) => s.done[`${course.id}-e${i}`] || 0)) : 0;

  return (
    <Page>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
        <CourseHeader course={course} n={n} h={h} p={p} bg={bg} className="xl:col-start-1 xl:row-start-1" />
        <ProgressPanel course={course} h={h} p={p} s={s} hydrated={hydrated} onStart={start} className="xl:col-start-2 xl:row-start-1" />

        <div className="min-w-0 space-y-6 xl:col-start-1 xl:row-start-2">
          {p.finished && completedAt > 0 && <CompletionCard course={course} completedAt={completedAt} xpEarned={p.xpEarned} next={next} />}
          <WhyItMatters course={course} />
          <Syllabus course={course} bg={bg} stats={stats} isOpen={isOpen} onToggle={toggle} onSetAll={setAll} />
          <HoursBreakdown course={course} h={h} bg={bg} />
        </div>

        <aside aria-label="About this course" className="min-w-0 xl:col-start-2 xl:row-start-2">
          <div className="grid gap-4 xl:sticky xl:top-24">
            <BuildCard course={course} bg={bg} onOpen={openAndScroll} />
            <TrackLinks prev={prev} next={next} bg={bg} className="hidden xl:block" />
          </div>
        </aside>
      </div>

      <BottomNav prev={prev} next={next} />
    </Page>
  );
}

function CourseHeader({ course, n, h, p, bg, className }: { course: Course; n: number; h: Hours; p: Progress; bg: Background; className?: string }) {
  const Icon = iconMap[course.icon];
  return (
    <section aria-labelledby="course-title" className={cn("relative overflow-hidden rounded-2xl border border-line p-5 sm:p-8", className)} style={{ background: tint(course, 13) }}>
      <Icon size={220} strokeWidth={1.25} className="pointer-events-none absolute -right-10 -bottom-12 opacity-[0.07]" aria-hidden />
      <div className="relative">
        <nav aria-label="Breadcrumb">
          <ol className="flex min-w-0 items-center gap-1.5 text-sm">
            <li className="shrink-0">
              <Link href="/courses" className="-my-3 inline-block py-3 font-medium text-muted underline-offset-4 hover:text-fg hover:underline">
                Courses
              </Link>
            </li>
            <li aria-hidden className="shrink-0 text-muted">
              <ChevronRight size={14} />
            </li>
            <li aria-current="page" className="min-w-0 truncate font-medium">
              {course.t}
            </li>
          </ol>
        </nav>

        <div className="mt-6 flex items-center gap-3">
          <CourseIcon course={course} size={52} className="rounded-2xl shadow-sm" />
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              Course {n} <span className="font-normal text-muted">· {courses.length}-course track</span>
            </p>
            <LevelBadge level={course.level} className="mt-1" />
          </div>
        </div>

        <h1 id="course-title" className="mt-5 text-3xl leading-tight font-bold tracking-tight text-balance wrap-break-word sm:text-4xl">
          {course.t}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">{course.summary}</p>

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <li className="inline-flex items-center gap-1.5">
            <Clock size={16} className="text-muted" aria-hidden />
            <span className="font-semibold">{h.total} h</span>
            <span className="text-muted">for {bgLabel[bg].toLowerCase()}</span>
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Zap size={16} className="text-muted" aria-hidden />
            <span className="font-semibold tabular-nums">{fmtNum(p.xpTotal)} XP</span>
          </li>
          <li className="inline-flex items-center gap-1.5">
            <ListChecks size={16} className="text-muted" aria-hidden />
            <span className="font-semibold tabular-nums">{p.total}</span>
            <span className="text-muted">items</span>
          </li>
          {course.proj && (
            <li className="inline-flex items-center gap-1.5">
              <Hammer size={16} className="text-muted" aria-hidden />
              <span className="text-muted">Portfolio project</span>
            </li>
          )}
        </ul>

        <ul aria-label="Skills" className="mt-5 flex flex-wrap gap-1.5">
          {course.skills.map((sk) => (
            <li key={sk} className="rounded-full border border-line bg-surface/80 px-3 py-1 text-[13px] font-medium">
              {sk}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProgressPanel({
  course,
  h,
  p,
  s,
  hydrated,
  onStart,
  className,
}: {
  course: Course;
  h: Hours;
  p: Progress;
  s: ProgressState;
  hydrated: boolean;
  onStart: () => void;
  className?: string;
}) {
  const pct = Math.round(p.pct * 100);
  const status = p.finished ? "Completed" : p.started ? "In progress" : "Not started";
  const sub = p.finished ? "Self-test passed" : p.started ? `${p.total - p.done} items to go` : "Tick items as you work through them";
  const cta = p.finished ? "Review" : p.started ? "Continue" : "Start course";
  const CtaIcon = p.finished ? RotateCcw : p.started ? ArrowRight : Play;
  const postponed = s.prefs.fast && course.id === "p8";
  // Dates read the clock, so they only render in the browser.
  const row = hydrated && !postponed ? timeline(s.prefs).rows.find((r) => r.course.id === course.id) : undefined;

  return (
    <Card className={cn("@container flex flex-col p-5 sm:p-6", className)}>
      <h2 className="sr-only">Your progress</h2>
      <div className="flex flex-col gap-5 @2xl:flex-row @2xl:items-center @2xl:gap-8">
        <div className="flex items-center gap-4 @2xl:flex-1">
          <ProgressRing value={p.pct} size={88} stroke={8} color={course.color}>
            <span className="text-lg font-bold tabular-nums">{pct}%</span>
          </ProgressRing>
          <div className="min-w-0">
            <p className="text-xl font-bold tracking-tight">{status}</p>
            <p className="mt-0.5 text-sm text-muted">{sub}</p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-3 @2xl:flex-1">
          <div className="rounded-xl bg-surface-2 px-3.5 py-3">
            <dt className="flex items-center gap-1.5 text-[13px] text-muted">
              <Zap size={14} aria-hidden /> XP earned
            </dt>
            <dd className="mt-0.5 font-bold tabular-nums">
              {fmtNum(p.xpEarned)} <span className="font-normal text-muted">/ {fmtNum(p.xpTotal)}</span>
            </dd>
          </div>
          <div className="rounded-xl bg-surface-2 px-3.5 py-3">
            <dt className="flex items-center gap-1.5 text-[13px] text-muted">
              <ListChecks size={14} aria-hidden /> Items done
            </dt>
            <dd className="mt-0.5 font-bold tabular-nums">
              {p.done} <span className="font-normal text-muted">/ {p.total}</span>
            </dd>
          </div>
        </dl>
        <Button size="lg" onClick={onStart} className="w-full @2xl:w-auto">
          <CtaIcon size={18} aria-hidden /> {cta}
        </Button>
      </div>

      <div className="mt-5 grid gap-4 border-t border-line pt-5 @lg:grid-cols-3">
        <PlanRow icon={<Hourglass size={16} />} title={fmtWeeks(h.total, s.prefs.hpw)} sub={`${h.total} h at ${s.prefs.hpw} h a week`} />
        {postponed ? (
          <PlanRow icon={<CalendarRange size={16} />} title="Postponed by fast track" sub="Your plan moves fine-tuning to after you're hired." />
        ) : (
          <PlanRow
            icon={<CalendarRange size={16} />}
            title={
              row ? (
                `${fmtDate(row.start)} – ${fmtDate(row.end)}`
              ) : (
                <>
                  <span className="inline-block h-4 w-40 animate-pulse rounded bg-surface-2 align-middle" aria-hidden />
                  <span className="sr-only">Loading dates</span>
                </>
              )
            }
            sub="Planned dates in your track"
          />
        )}
        <PlanRow
          icon={<Settings2 size={16} />}
          title={bgLabel[s.prefs.bg]}
          sub={
            <Link href="/track" className="-my-3 inline-block py-3 font-semibold text-fg underline underline-offset-4 hover:no-underline">
              Change pace or background
            </Link>
          }
        />
      </div>
    </Card>
  );
}

function PlanRow({ icon, title, sub }: { icon: ReactNode; title: ReactNode; sub: ReactNode }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 text-sm">
        <p className="font-semibold">{title}</p>
        <div className="mt-0.5 text-[13px] text-muted">{sub}</div>
      </div>
    </div>
  );
}

function WhyItMatters({ course }: { course: Course }) {
  return (
    <section aria-labelledby="why-title" className="rounded-2xl border border-l-4 border-line bg-surface p-5 sm:p-6" style={{ borderLeftColor: course.color }}>
      <div className="flex items-start gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: tint(course, 20) }} aria-hidden>
          <Lightbulb size={20} />
        </span>
        <div className="min-w-0">
          <h2 id="why-title" className="text-lg font-bold tracking-tight">
            Why it matters
          </h2>
          <p className="mt-1 text-[15px] leading-relaxed">{course.why}</p>
        </div>
      </div>
    </section>
  );
}

function Term({ swatch, label, value, sub, strong }: { swatch?: string; label: string; value: string; sub: string; strong?: boolean }) {
  return (
    <span className={cn("inline-flex min-w-0 flex-col rounded-xl px-3.5 py-2.5", strong ? "bg-fg text-bg" : "bg-surface-2")}>
      <span className={cn("flex items-center gap-1.5 text-xs font-medium", strong ? "opacity-75" : "text-muted")}>
        {swatch && <span className="size-2.5 rounded-sm" style={{ background: swatch }} />}
        {label}
      </span>
      <span className="text-lg leading-tight font-bold tabular-nums">{value}</span>
      <span className={cn("text-xs", strong ? "opacity-75" : "text-muted")}>{sub}</span>
    </span>
  );
}

function HoursBreakdown({ course, h, bg }: { course: Course; h: Hours; bg: Background }) {
  const build = h.ex + h.pr;
  const buffer = Math.max(0, h.total - h.learn - build);
  const sum = h.learn + build + buffer || 1;
  const buildWhat = course.proj ? "exercises, project" : "exercises";
  const bufferFill = "repeating-linear-gradient(135deg, var(--line) 0 4px, transparent 4px 8px)";
  return (
    <section aria-labelledby="hours-title" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 id="hours-title" className="text-lg font-bold tracking-tight">
        How the hours add up
      </h2>
      <p className="mt-1 text-sm text-muted">
        Estimated for your background: <span className="font-semibold text-fg">{bgLabel[bg].toLowerCase()}</span>.
      </p>
      <p className="sr-only">
        Learn {fmtH(h.learn)} h of core resources + build {fmtH(build)} h ({buildWhat}) + 15% buffer = {h.total} h.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2" aria-hidden>
        <Term swatch={course.color} label="Learn" value={`${fmtH(h.learn)} h`} sub="core resources" />
        <span className="px-0.5 text-lg font-bold text-muted">+</span>
        <Term swatch="var(--fg)" label="Build" value={`${fmtH(build)} h`} sub={buildWhat} />
        <span className="px-0.5 text-lg font-bold text-muted">+</span>
        <Term label="Buffer" value="15%" sub="review, detours" />
        <span className="px-0.5 text-lg font-bold text-muted">=</span>
        <Term label="Total" value={`${h.total} h`} sub="for this course" strong />
      </div>
      <div className="mt-5 flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <span className="h-full" style={{ width: `${(h.learn / sum) * 100}%`, background: course.color }} />
        <span className="h-full bg-fg" style={{ width: `${(build / sum) * 100}%` }} />
        <span className="h-full" style={{ width: `${(buffer / sum) * 100}%`, background: bufferFill }} />
      </div>
      <p className="mt-3 text-[13px] text-muted">
        Rounded to the nearest 5 hours. Optional resources, and resources not needed for your background, are not counted.
      </p>
    </section>
  );
}

function BuildCard({ course, bg, onOpen }: { course: Course; bg: Background; onOpen: (key: string) => void }) {
  const proj = course.proj;
  if (!proj)
    return (
      <Card className="p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-muted">
          <Hammer size={16} aria-hidden /> What you&apos;ll do
        </p>
        <p className="mt-2 text-sm text-muted">This course has no portfolio project. You finish it with {course.ex.length} short exercises:</p>
        <ul className="mt-3 space-y-2 text-sm">
          {course.ex.map((x) => (
            <li key={x} className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full" style={{ background: course.color }} aria-hidden />
              {x}
            </li>
          ))}
        </ul>
        <Button variant="secondary" className="mt-4 w-full sm:w-auto xl:w-full" onClick={() => onOpen("exercises")}>
          See the exercises
        </Button>
      </Card>
    );
  return (
    <Card className="p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-muted">
        <Hammer size={16} aria-hidden /> What you&apos;ll build
      </p>
      <h3 className="mt-2 text-lg leading-snug font-bold tracking-tight">{proj.t}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{proj.d}</p>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
        <span className="inline-flex items-center gap-1">
          <Clock size={14} aria-hidden /> {fmtH(hv(proj.h, bg))} h
        </span>
        <span className="inline-flex items-center gap-1">
          <ListChecks size={14} aria-hidden /> {proj.a.length} acceptance criteria
        </span>
      </div>
      <Button variant="secondary" className="mt-4 w-full sm:w-auto xl:w-full" onClick={() => onOpen("project")}>
        See the project brief
      </Button>
    </Card>
  );
}

function TrackLink({ course, label }: { course: Course; label: string }) {
  return (
    <Link href={`/courses/${course.slug}`} className="flex min-h-11 items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-surface-2">
      <CourseIcon course={course} size={36} />
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted">{label}</span>
        <span className="block truncate text-sm font-semibold">{course.t}</span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />
    </Link>
  );
}

function TrackLinks({ prev, next, bg, className }: { prev?: Course; next?: Course; bg: Background; className?: string }) {
  return (
    <Card className={cn("p-2", className)}>
      <p className="px-2.5 pt-2 pb-1 text-sm font-semibold text-muted">In the track</p>
      {next && <TrackLink course={next} label={`Up next · ${courseHours(next, bg).total} h`} />}
      {prev && <TrackLink course={prev} label="Previous" />}
      <Link href="/courses" className="flex min-h-11 items-center gap-3 rounded-xl p-2.5 text-sm font-semibold transition-colors hover:bg-surface-2">
        <span className="grid size-9 place-items-center rounded-xl bg-surface-2" aria-hidden>
          <BookOpen size={18} />
        </span>
        All courses
      </Link>
    </Card>
  );
}

function BottomNav({ prev, next }: { prev?: Course; next?: Course }) {
  const box = "group flex min-h-20 items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition hover:border-fg/30 hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,.25)]";
  return (
    <nav aria-label="Previous and next course" className="mt-12 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
      {prev ? (
        <Link href={`/courses/${prev.slug}`} className={box}>
          <ArrowLeft size={20} className="shrink-0 text-muted transition-transform group-hover:-translate-x-0.5" aria-hidden />
          <CourseIcon course={prev} size={40} />
          <span className="min-w-0">
            <span className="block text-[13px] text-muted">Previous course</span>
            <span className="block font-bold leading-snug">{prev.t}</span>
          </span>
        </Link>
      ) : (
        <Link href="/courses" className={box}>
          <ArrowLeft size={20} className="shrink-0 text-muted transition-transform group-hover:-translate-x-0.5" aria-hidden />
          <span className="min-w-0">
            <span className="block text-[13px] text-muted">Catalog</span>
            <span className="block font-bold leading-snug">All courses</span>
          </span>
        </Link>
      )}
      {next ? (
        <Link href={`/courses/${next.slug}`} className={box}>
          <CourseIcon course={next} size={40} />
          <span className="min-w-0 flex-1 sm:-order-1 sm:text-right">
            <span className="block text-[13px] text-muted">Next course</span>
            <span className="block font-bold leading-snug">{next.t}</span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : (
        <Link href="/practice" className={box}>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2" aria-hidden>
            <MessageSquare size={20} />
          </span>
          <span className="min-w-0 flex-1 sm:-order-1 sm:text-right">
            <span className="block text-[13px] text-muted">Keep practising</span>
            <span className="block font-bold leading-snug">Interview practice</span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </nav>
  );
}
