"use client";
import { ArrowRight, CalendarDays, Check, CircleCheck, CirclePause, CirclePlay, Clock, Lock } from "lucide-react";
import type { ReactNode } from "react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { courseHours, courseProgress, courses, currentCourse, fmtDate, timeline, type TimelineRow } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { CourseIcon } from "@/components/course-icon";
import { Button, LevelBadge, Pill, ProgressBar, SectionTitle, cn } from "@/components/ui";
import { useHydrated } from "./hooks";
import { courseCta, courseStatus, statusLabel, type CourseStatus } from "./plan";
import { Skel } from "./skeleton";

const statusIcon: Record<CourseStatus, ReactNode> = {
  completed: <CircleCheck size={14} aria-hidden />,
  "in-progress": <CirclePlay size={14} aria-hidden />,
  "up-next": <ArrowRight size={14} aria-hidden />,
  postponed: <CirclePause size={14} aria-hidden />,
  "not-started": <Lock size={13} aria-hidden />,
};
const statusTone: Record<CourseStatus, "ok" | "brand" | "dark" | "outline"> = {
  completed: "ok",
  "in-progress": "brand",
  "up-next": "dark",
  postponed: "outline",
  "not-started": "outline",
};

/** Career-track syllabus: every course in order with status, dates and progress. */
export function TrackPath() {
  const s = useProgress();
  const hydrated = useHydrated();
  const tl = hydrated ? timeline(s.prefs) : null;
  const rows = new Map<string, TimelineRow>(tl ? tl.rows.map((r) => [r.course.id, r]) : []);
  const cur = currentCourse(s);
  return (
    <section aria-labelledby="track-path-title">
      <SectionTitle
        title={<span id="track-path-title">Track path</span>}
        subtitle={`${courses.length} courses in order. Each one has guided resources, exercises, a project and a self-test that completes it.`}
      />
      <ol>
        {courses.map((c, i) => (
          <PathItem key={c.id} course={c} last={i === courses.length - 1} hydrated={hydrated} status={hydrated ? courseStatus(c, s, cur) : null} row={rows.get(c.id)} />
        ))}
      </ol>
    </section>
  );
}

function PathItem({ course: c, last, hydrated, status, row }: { course: Course; last: boolean; hydrated: boolean; status: CourseStatus | null; row?: TimelineRow }) {
  const s = useProgress();
  const p = courseProgress(c, s);
  const hours = courseHours(c, s.prefs.bg).total;
  const n = courseNumber(c);
  const isCurrent = status === "up-next" || (status === "in-progress" && currentCourse(s)?.id === c.id);
  const dim = status === "not-started" || status === "postponed";
  const cta = status ? courseCta(status) : "Open course";

  return (
    <li className="relative flex gap-3 pb-4 last:pb-0 sm:gap-5">
      <div className="relative flex w-10 shrink-0 justify-center">
        {!last && <span aria-hidden className={cn("absolute top-13 -bottom-7 left-1/2 w-0.5 -translate-x-1/2 rounded-full", status === "completed" ? "bg-ok" : "bg-line")} />}
        <span
          aria-hidden
          className={cn(
            "relative mt-3 grid size-10 place-items-center rounded-full text-sm font-bold tabular-nums",
            status === "completed" && "bg-ok text-white",
            isCurrent && "bg-brand text-brand-ink ring-4 ring-brand/30",
            status === "in-progress" && !isCurrent && "border-2 border-fg bg-surface text-fg",
            status === "postponed" && "border-2 border-dashed border-line bg-surface text-muted",
            (status === "not-started" || status === null) && "border-2 border-line bg-surface-2 text-muted",
          )}
        >
          {status === "completed" ? <Check size={18} strokeWidth={3} /> : status === "not-started" ? <Lock size={15} /> : status === "postponed" ? <CirclePause size={17} /> : n}
        </span>
      </div>

      <div
        className={cn(
          "min-w-0 flex-1 rounded-2xl border bg-surface p-4 transition-colors sm:p-5",
          isCurrent ? "border-fg/40 shadow-[0_8px_30px_-16px_rgba(0,0,0,.35)]" : "border-line hover:border-fg/25",
        )}
      >
        <div className="flex items-start gap-3 sm:gap-4">
          <CourseIcon course={c} size={44} className={cn(dim && "opacity-60 grayscale")} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-[13px] font-medium text-muted">Course {n}</span>
              {status ? (
                <Pill tone={statusTone[status]}>
                  {statusIcon[status]}
                  {statusLabel[status]}
                </Pill>
              ) : (
                <Skel w={90} h={22} className="rounded-full" />
              )}
            </div>
            <h3 className={cn("mt-1 text-lg leading-snug font-bold tracking-tight", dim && "text-fg/80")}>{c.t}</h3>
            <p className="mt-1 hidden text-sm text-muted sm:line-clamp-2">{c.summary}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
              <LevelBadge level={c.level} />
              <span className="inline-flex items-center gap-1">
                <Clock size={14} aria-hidden /> {hydrated ? `${hours} h` : <Skel w={36} h={13} />}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={14} aria-hidden />
                {!hydrated ? <Skel w={150} h={13} /> : status === "postponed" ? "After you're hired" : row ? `${fmtDate(row.start)} – ${fmtDate(row.end)}` : null}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <ProgressBar value={hydrated ? p.pct : 0} color={status === "completed" ? "var(--ok)" : c.color} className="flex-1" />
            <span className="w-10 text-right text-[13px] font-semibold tabular-nums">{hydrated ? `${Math.round(p.pct * 100)}%` : ""}</span>
          </div>
          <Button href={`/courses/${c.slug}`} variant={isCurrent ? "primary" : "secondary"} className="w-full sm:w-36" aria-label={`${cta}: ${c.t}`}>
            {cta}
          </Button>
        </div>
      </div>
    </li>
  );
}
