"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ChevronRight, Clock, Hammer, Info, Layers, ListChecks, MessageSquare, Play, RotateCcw, Timer, Zap } from "lucide-react";
import { courseBySlug, courseNumber, courses } from "@/data/courses";
import type { Background, Course, Track } from "@/data/types";
import { CourseIcon } from "@/components/course-icon";
import { Button, Card, LevelBadge, Page, ProgressRing, TextLink, cn } from "@/components/ui";
import { TRACKS, courseHours, courseProgress, courseProject, fmtH, fmtRange, hv, planCourses, timeline } from "@/lib/curriculum";
import { useProgress, type ProgressState } from "@/lib/progress";
import { CompletionCard } from "./certificate";
import { bgName, fmtNum, fmtWeeks, scrollToEl, useHydrated } from "./helpers";
import { LessonPlan } from "@/components/player/chapter-list";
import type { CourseOutline } from "@/lib/outline";
import { Syllabus, chapterButtonId, chapterDomId, chapterStats, type ChapterStat } from "./syllabus";

type Hours = ReturnType<typeof courseHours>;
type Progress = ReturnType<typeof courseProgress>;
type ChapterItem = ChapterStat["items"][number];

const pad = (n: number) => String(n).padStart(2, "0");

/** The whole /courses/[slug] page body. Reads progress, so it is a client component. */
export function CourseView({ slug, outline }: { slug: string; outline: CourseOutline }) {
  const course = courseBySlug(slug);
  if (!course) return null;
  return <CourseBody key={course.id} course={course} outline={outline} />;
}

function CourseBody({ course, outline }: { course: Course; outline: CourseOutline }) {
  const s = useProgress();
  const hydrated = useHydrated();
  const bg = s.prefs.bg;
  const track = s.prefs.track;
  const h = courseHours(course, bg, track);
  const p = courseProgress(course, s);
  const stats = chapterStats(course, bg, s.done, track);
  const firstIncomplete = stats.find((c) => !c.complete)?.key ?? null;
  const chapterItems = (key: string) => stats.find((c) => c.key === key)?.items ?? [];

  const n = courseNumber(course);
  const prev = courses[n - 1];
  const next = courses[n + 1];
  // "Next" in the side panel and on the certificate follows the learner's plan (fast track skips fine-tuning).
  const plan = planCourses(s.prefs);
  const nextPlanned = courses.slice(n + 1).find((c) => plan.includes(c));

  // Ticks on items this course shows but doesn't count (optional, other background) earn bonus XP;
  // ticks on items the current track hides stay saved and still count toward the learner's level.
  const items = stats.flatMap((c) => c.items);
  const bonusXp = items.reduce((a, i) => a + (s.done[i.id] && !(i.counted && !i.optional) ? i.xp : 0), 0);
  const shown = new Set(items.map((i) => i.id));
  const hiddenTicks = Object.keys(s.done).filter((id) => id.startsWith(`${course.id}-`) && !shown.has(id)).length;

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

  const completedAt = p.finished ? Math.max(0, ...chapterItems("assessment").map((i) => s.done[i.id] || 0)) : 0;
  const build = h.ex + h.pr;

  return (
    <Page>
      <CourseBanner course={course} n={n} h={h} p={p} s={s} bonusXp={bonusXp} chapterCount={outline.chapters.length} hydrated={hydrated} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-8">
        <div className="min-w-0 space-y-8">
          <WhyItMatters course={course} />
          <LessonPlan course={course} outline={outline} />
          <Syllabus
            course={course}
            bg={bg}
            stats={stats}
            isOpen={isOpen}
            onToggle={toggle}
            onSetAll={setAll}
            footer={
              <>
                <p className="mt-4 text-sm text-muted">
                  <span className="font-semibold text-fg">Hours for {bgName(bg)}:</span> {fmtH(h.learn)} h learning + {fmtH(build)} h building + 15% buffer ={" "}
                  <span className="font-semibold text-fg">{h.total} h</span>, rounded to the nearest 5. Optional resources are not counted.
                </p>
                {hiddenTicks > 0 && (
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-muted">
                    <Info size={15} className="mt-0.5 shrink-0" aria-hidden />
                    <span>
                      {hiddenTicks === 1 ? "1 item you ticked is" : `${hiddenTicks} items you ticked are`} not part of the {(TRACKS[track] ?? TRACKS.sprint).name.toLowerCase()}, so{" "}
                      {hiddenTicks === 1 ? "it is" : "they are"} hidden here. Ticks stay saved and their XP still counts toward your level.
                    </span>
                  </p>
                )}
              </>
            }
          />
        </div>

        <aside aria-label="About this course" className="min-w-0 space-y-5">
          {p.finished && completedAt > 0 && <CompletionCard course={course} completedAt={completedAt} xpEarned={p.xpEarned} next={nextPlanned} />}
          <BuildCard course={course} bg={bg} track={track} exercises={chapterItems("exercises")} onOpen={openAndScroll} />
          <HoursCard h={h} bg={bg} exercises={chapterItems("exercises").length} />
          <TrackPanel prev={prev} next={nextPlanned} skipped={nextPlanned !== next} s={s} />
        </aside>
      </div>

      <BottomNav prev={prev} next={next} />
    </Page>
  );
}

/* ----------------------------------------------------------------------------------------------
 * Ink header banner
 * -------------------------------------------------------------------------------------------- */

function MetaItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5">
      <span className="text-ink-muted" aria-hidden>
        {icon}
      </span>
      {children}
    </li>
  );
}

function CourseBanner({
  course,
  n,
  h,
  p,
  s,
  bonusXp,
  chapterCount,
  hydrated,
}: {
  course: Course;
  n: number;
  h: Hours;
  p: Progress;
  s: ProgressState;
  bonusXp: number;
  chapterCount: number;
  hydrated: boolean;
}) {
  const cta = p.finished ? "Review course" : p.started ? "Continue course" : "Start course";
  const CtaIcon = p.finished ? RotateCcw : p.started ? ArrowRight : Play;
  return (
    <section aria-labelledby="course-title" className="ink-lines mb-8 rounded-xl bg-ink px-5 py-6 text-ink-fg sm:px-8 sm:py-8">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start xl:gap-8">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb">
            <ol className="flex min-w-0 items-center gap-1.5 text-sm text-ink-muted">
              <li className="shrink-0">
                <Link href="/courses" className="-my-3 inline-block py-3 font-medium underline-offset-4 hover:text-ink-fg hover:underline">
                  Courses
                </Link>
              </li>
              <li aria-hidden className="shrink-0">
                <ChevronRight size={14} />
              </li>
              <li aria-current="page" className="min-w-0 truncate font-medium">
                {course.t}
              </li>
            </ol>
          </nav>

          <div className="mt-5 flex items-center gap-3">
            <CourseIcon course={course} size={40} />
            <p className="eyebrow !text-ink-muted">
              Course {pad(n)} · {courses.length}-course track
            </p>
          </div>

          <h1 id="course-title" className="mt-4 text-3xl leading-tight font-bold tracking-tight text-balance wrap-break-word sm:text-4xl">
            {course.t}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-fg/85 sm:text-lg">{course.summary}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <LevelBadge level={course.level} onInk />
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-fg" aria-label="Course facts">
              <MetaItem icon={<Clock size={16} />}>
                <span>
                  <span className="font-semibold">{h.total} h</span> <span className="text-ink-muted">for {bgName(s.prefs.bg)}</span>
                </span>
              </MetaItem>
              <MetaItem icon={<Zap size={16} />}>
                <span className="font-semibold tabular-nums">{fmtNum(p.xpTotal)} XP</span>
              </MetaItem>
              <MetaItem icon={<Layers size={16} />}>
                <span>
                  <span className="font-semibold tabular-nums">{chapterCount}</span> <span className="text-ink-muted">chapters</span>
                </span>
              </MetaItem>
              <MetaItem icon={<ListChecks size={16} />}>
                <span>
                  <span className="font-semibold tabular-nums">{p.total}</span> <span className="text-ink-muted">items</span>
                </span>
              </MetaItem>
            </ul>
          </div>

          <ul aria-label="Skills" className="mt-5 flex flex-wrap gap-1.5">
            {course.skills.map((sk) => (
              <li key={sk} className="rounded-md bg-ink-2 px-2 py-0.5 text-[13px] font-semibold text-ink-fg">
                {sk}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={`/courses/${course.slug}/learn`}>
              <CtaIcon size={18} aria-hidden /> {cta}
            </Button>
            <Button href="#syllabus" variant="inverse">
              <ListChecks size={18} aria-hidden /> Course plan
            </Button>
          </div>
        </div>

        <ProgressCard course={course} h={h} p={p} s={s} bonusXp={bonusXp} hydrated={hydrated} />
      </div>
    </section>
  );
}

function ProgressCard({ course, h, p, s, bonusXp, hydrated }: { course: Course; h: Hours; p: Progress; s: ProgressState; bonusXp: number; hydrated: boolean }) {
  const pct = Math.round(p.pct * 100);
  const left = p.total - p.done;
  const status = p.finished ? "Completed" : p.started ? "In progress" : "Not started";
  const sub = p.finished ? "Self-test passed" : p.started ? `${left} ${left === 1 ? "item" : "items"} to go` : "Pass chapter quizzes to progress";
  const postponed = s.prefs.fast && course.id === "p8";
  // Dates read the clock, so they only render in the browser.
  const row = hydrated && !postponed ? timeline(s.prefs, undefined, s).rows.find((r) => r.course.id === course.id) : undefined;

  return (
    <div className="@container rounded-lg border border-line bg-surface p-5 text-fg shadow-card">
      <h2 className="eyebrow">Your progress</h2>
      <div className="mt-3 flex items-center gap-4">
        <ProgressRing value={p.pct} size={64} stroke={6} color={p.finished ? "var(--ok)" : undefined}>
          <span className="text-sm font-bold tabular-nums">{pct}%</span>
        </ProgressRing>
        <div className="min-w-0">
          <p className="text-lg leading-tight font-bold tracking-tight">{status}</p>
          <p className="mt-0.5 text-sm text-muted">{sub}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 @xl:grid-cols-4">
        <Fact label="XP earned">
          {fmtNum(p.xpEarned - bonusXp)} <span className="font-normal text-muted">/ {fmtNum(p.xpTotal)}</span>
          {bonusXp > 0 && <span className="block text-xs font-normal text-muted">+{fmtNum(bonusXp)} from optional items</span>}
        </Fact>
        <Fact label="Items done">
          {p.done} <span className="font-normal text-muted">/ {p.total}</span>
        </Fact>
        <Fact label="At your pace" className="col-span-2 @xl:col-span-1">
          {fmtWeeks(h.total, s.prefs.hpw)} <span className="font-normal text-muted">at {s.prefs.hpw} h a week</span>
        </Fact>
        <Fact label={p.finished ? "Dates" : "Planned dates"} className="col-span-2 @xl:col-span-1">
          {postponed ? (
            <span className="font-normal">Postponed by fast track</span>
          ) : row ? (
            fmtRange(row.start, row.end)
          ) : (
            <>
              <span className="inline-block h-4 w-40 max-w-full animate-pulse rounded-md bg-surface-2 align-middle" aria-hidden />
              <span className="sr-only">Loading dates</span>
            </>
          )}
        </Fact>
      </dl>
    </div>
  );
}

function Fact({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-bold tabular-nums">{children}</dd>
    </div>
  );
}

/* ----------------------------------------------------------------------------------------------
 * Main column
 * -------------------------------------------------------------------------------------------- */

function WhyItMatters({ course }: { course: Course }) {
  return (
    <section aria-labelledby="why-title" className="relative overflow-hidden rounded-lg border border-line bg-surface py-5 pr-5 pl-6 shadow-card sm:py-6 sm:pr-6 sm:pl-7">
      <span className="absolute inset-y-0 left-0 w-[3px] bg-accent" aria-hidden />
      <h2 id="why-title" className="eyebrow">
        Why it matters
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed">{course.why}</p>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------------
 * Sidebar
 * -------------------------------------------------------------------------------------------- */

function SideHeading({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <h2 className="eyebrow flex items-center gap-1.5">
      {icon && <span aria-hidden>{icon}</span>}
      {children}
    </h2>
  );
}

function BuildCard({ course, bg, track, exercises, onOpen }: { course: Course; bg: Background; track: Track; exercises: ChapterItem[]; onOpen: (key: string) => void }) {
  const proj = courseProject(course, track);
  if (!proj)
    return (
      <Card className="p-5">
        <SideHeading icon={<Hammer size={14} />}>What you&apos;ll do</SideHeading>
        <p className="mt-2 text-sm text-muted">No portfolio project in this course on your track. You finish it with short exercises:</p>
        <ul className="mt-3 space-y-2 text-sm">
          {exercises.map((x) => (
            <li key={x.id} className="flex gap-2">
              <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-fg" aria-hidden />
              {x.label}
            </li>
          ))}
        </ul>
        <Button variant="secondary" size="sm" className="mt-4 h-10 w-full" onClick={() => onOpen("exercises")}>
          See the exercises
        </Button>
      </Card>
    );
  return (
    <Card className="p-5">
      <SideHeading icon={<Hammer size={14} />}>What you&apos;ll build</SideHeading>
      <h3 className="mt-2 text-lg leading-snug font-bold tracking-tight">{proj.t}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{proj.d}</p>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
        <span className="inline-flex items-center gap-1">
          <Clock size={14} aria-hidden /> {fmtH(hv(proj.h, bg))} h
        </span>
        <span className="inline-flex items-center gap-1">
          <ListChecks size={14} aria-hidden /> {proj.a.length} acceptance {proj.a.length === 1 ? "criterion" : "criteria"}
        </span>
      </div>
      <Button variant="secondary" size="sm" className="mt-4 h-10 w-full" onClick={() => onOpen("project")}>
        See the project brief
      </Button>
    </Card>
  );
}

function HoursCard({ h, bg, exercises }: { h: Hours; bg: Background; exercises: number }) {
  const buffer = Math.max(0, h.total - h.learn - h.ex - h.pr);
  const rows: { label: string; sub: string; value: number; mark: string }[] = [
    { label: "Learn", sub: "core resources", value: h.learn, mark: "bg-fg" },
    { label: "Exercises", sub: `${exercises} ${exercises === 1 ? "build" : "builds"}`, value: h.ex, mark: "bg-muted" },
    ...(h.pr > 0 ? [{ label: "Project", sub: "portfolio piece", value: h.pr, mark: "bg-line-strong" }] : []),
    { label: "Buffer", sub: "15% plus rounding", value: buffer, mark: "bg-surface-3" },
  ];
  return (
    <Card className="p-5">
      <SideHeading icon={<Timer size={14} />}>Hours breakdown</SideHeading>
      <p className="mt-2 text-sm text-muted">
        For <span className="font-semibold text-fg">{bgName(bg)}</span>
      </p>
      <div className="mt-3 flex h-2 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden>
        {rows
          .filter((r) => r.value > 0)
          .map((r) => (
            <span key={r.label} className={cn("h-full min-w-0 basis-0", r.mark)} style={{ flexGrow: r.value }} />
          ))}
      </div>
      <dl className="mt-3 divide-y divide-line text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-2 py-2">
            <span className={cn("size-2.5 shrink-0 rounded-sm", r.mark)} aria-hidden />
            <dt className="min-w-0 flex-1">
              <span className="font-semibold">{r.label}</span> <span className="text-muted">· {r.sub}</span>
            </dt>
            <dd className="font-semibold tabular-nums">{fmtH(r.value)} h</dd>
          </div>
        ))}
        <div className="flex items-center gap-2 pt-2">
          <dt className="flex-1 font-bold">Total</dt>
          <dd className="font-bold tabular-nums">{h.total} h</dd>
        </div>
      </dl>
    </Card>
  );
}

function TrackCard({ course, label, meta }: { course: Course; label: string; meta?: string }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex min-h-11 items-center gap-3 rounded-lg border border-line bg-surface p-3 transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-lift"
    >
      <CourseIcon course={course} size={36} />
      <span className="min-w-0 flex-1">
        <span className="eyebrow block !text-[11px]">{label}</span>
        <span className="block text-sm leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">{course.t}</span>
        {meta && <span className="block text-[13px] text-muted">{meta}</span>}
      </span>
      <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />
    </Link>
  );
}

function TrackPanel({ prev, next, skipped, s }: { prev?: Course; next?: Course; skipped: boolean; s: ProgressState }) {
  return (
    <section aria-labelledby="track-panel-title" className="rounded-lg bg-surface-2 p-4">
      <h2 id="track-panel-title" className="eyebrow">
        In the track
      </h2>
      <div className="mt-3 space-y-2">
        {prev ? (
          <TrackCard course={prev} label="Prerequisite" meta={`Course ${pad(courseNumber(prev))}`} />
        ) : (
          <div className="rounded-lg border border-line bg-surface p-3">
            <span className="eyebrow block !text-[11px]">Prerequisite</span>
            <span className="block text-sm font-semibold">None. The track starts here.</span>
          </div>
        )}
        {next ? (
          <TrackCard course={next} label={skipped ? "Next in your plan" : "Next course"} meta={`${courseHours(next, s.prefs.bg, s.prefs.track).total} h · ${next.level}`} />
        ) : (
          <Link href="/practice" className="group flex min-h-11 items-center gap-3 rounded-lg border border-line bg-surface p-3 transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-lift">
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-surface-2" aria-hidden>
              <MessageSquare size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="eyebrow block !text-[11px]">After the last course</span>
              <span className="block text-sm font-semibold group-hover:underline group-hover:underline-offset-4">Interview practice</span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />
          </Link>
        )}
      </div>
      <div className="mt-4 border-t border-line-strong/60 pt-3">
        <p className="text-[13px] text-muted">
          Your plan: {s.prefs.hpw} h a week · {bgName(s.prefs.bg)}
          {s.prefs.fast ? " · fast track" : ""}
        </p>
        <TextLink href="/track" className="mt-1 min-h-10 text-sm">
          Adjust your pace <ChevronRight size={15} aria-hidden />
        </TextLink>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------------
 * Bottom navigation
 * -------------------------------------------------------------------------------------------- */

function BottomNav({ prev, next }: { prev?: Course; next?: Course }) {
  const box =
    "group flex min-h-20 items-center gap-4 rounded-lg border border-line bg-surface p-4 shadow-card transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-lift";
  return (
    <nav aria-label="Previous and next course" className="mt-10 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
      {prev ? (
        <Link href={`/courses/${prev.slug}`} className={box}>
          <ArrowLeft size={20} className="shrink-0 text-muted" aria-hidden />
          <CourseIcon course={prev} size={40} />
          <span className="min-w-0">
            <span className="eyebrow block">Previous course</span>
            <span className="mt-0.5 block leading-snug font-bold group-hover:underline group-hover:underline-offset-4">{prev.t}</span>
          </span>
        </Link>
      ) : (
        <Link href="/courses" className={box}>
          <ArrowLeft size={20} className="shrink-0 text-muted" aria-hidden />
          <span className="min-w-0">
            <span className="eyebrow block">Catalog</span>
            <span className="mt-0.5 block leading-snug font-bold group-hover:underline group-hover:underline-offset-4">All courses</span>
          </span>
        </Link>
      )}
      {next ? (
        <Link href={`/courses/${next.slug}`} className={box}>
          <CourseIcon course={next} size={40} />
          <span className="min-w-0 flex-1 sm:-order-1 sm:text-right">
            <span className="eyebrow block">Next course</span>
            <span className="mt-0.5 block leading-snug font-bold group-hover:underline group-hover:underline-offset-4">{next.t}</span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-muted" aria-hidden />
        </Link>
      ) : (
        <Link href="/practice" className={box}>
          <span className="grid size-10 shrink-0 place-items-center rounded-md bg-surface-2" aria-hidden>
            <MessageSquare size={20} />
          </span>
          <span className="min-w-0 flex-1 sm:-order-1 sm:text-right">
            <span className="eyebrow block">Keep practising</span>
            <span className="mt-0.5 block leading-snug font-bold group-hover:underline group-hover:underline-offset-4">Interview practice</span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-muted" aria-hidden />
        </Link>
      )}
    </nav>
  );
}
