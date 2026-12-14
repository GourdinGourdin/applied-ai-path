"use client";
import { CalendarDays, Check, CircleCheck, Clock, ListOrdered } from "lucide-react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { courseHours, courseProgress, courses, currentCourse, fmtDate, timeline, type TimelineRow } from "@/lib/curriculum";
import { useProgress, type ProgressState } from "@/lib/progress";
import { CourseIcon } from "@/components/course-icon";
import { Button, Pill, ProgressBar, SectionTitle, cn } from "@/components/ui";
import { useHydrated } from "./hooks";
import { courseCta, courseStatus, statusLabel, type CourseStatus } from "./plan";
import { Skel } from "./skeleton";

const nn = (n: number) => String(n).padStart(2, "0");

const statusTone: Record<CourseStatus, "ok" | "accent" | "dark" | "outline"> = {
  completed: "ok",
  "in-progress": "accent",
  "up-next": "dark",
  postponed: "outline",
  "not-started": "outline",
};

/** Career-track syllabus: every course in order on a connector line, with status, dates and progress. */
export function TrackPath() {
  const s = useProgress();
  const hydrated = useHydrated();
  const tl = hydrated ? timeline(s.prefs) : null;
  const rows = new Map<string, TimelineRow>(tl ? tl.rows.map((r) => [r.course.id, r]) : []);
  const cur = currentCourse(s);
  return (
    <section aria-labelledby="track-path-title">
      <SectionTitle
        icon={<ListOrdered size={20} aria-hidden className="text-muted" />}
        title={<span id="track-path-title">Track syllabus</span>}
        subtitle={`${courses.length} courses in order. Each ends in a self-test that completes it.`}
      />
      <ol>
        {courses.map((c, i) => (
          <PathItem
            key={c.id}
            s={s}
            course={c}
            last={i === courses.length - 1}
            hydrated={hydrated}
            status={hydrated ? courseStatus(c, s, cur) : null}
            isCurrent={hydrated && cur?.id === c.id}
            row={rows.get(c.id)}
          />
        ))}
      </ol>
    </section>
  );
}

function PathItem({
  s,
  course: c,
  last,
  hydrated,
  status,
  isCurrent,
  row,
}: {
  s: ProgressState;
  course: Course;
  last: boolean;
  hydrated: boolean;
  status: CourseStatus | null;
  isCurrent: boolean;
  row?: TimelineRow;
}) {
  const p = courseProgress(c, s);
  const hours = courseHours(c, s.prefs.bg, s.prefs.track).total;
  const n = nn(courseNumber(c));
  const done = status === "completed";
  const dim = status === "postponed";
  const cta = status ? courseCta(status) : "Open course";

  return (
    <li className="relative flex gap-3 pb-3 last:pb-0 sm:gap-4">
      {/* Number + connector */}
      <div className="relative flex w-9 shrink-0 justify-center">
        {!last && <span aria-hidden className={cn("absolute top-[52px] -bottom-4 left-1/2 w-px -translate-x-1/2", done ? "bg-ok" : "bg-line-strong")} />}
        <span
          aria-hidden
          className={cn(
            "relative mt-4 grid size-9 place-items-center rounded-full text-[13px] font-bold tabular-nums",
            done && "bg-ok text-surface",
            !done && isCurrent && "border-2 border-accent bg-surface text-accent-text ring-4 ring-accent-soft",
            !done && !isCurrent && status === "postponed" && "border-2 border-dashed border-line-strong bg-surface text-muted",
            !done && !isCurrent && status !== "postponed" && "border-2 border-line-strong bg-surface text-muted",
          )}
        >
          {done ? <Check size={17} strokeWidth={3} /> : n}
        </span>
      </div>

      <div
        className={cn(
          "min-w-0 flex-1 rounded-lg border bg-surface shadow-card transition-[border-color,box-shadow]",
          isCurrent ? "border-line-strong shadow-lift" : "border-line hover:border-line-strong",
        )}
      >
        <div className="flex items-start gap-3 p-4 sm:gap-4 sm:p-5">
          <CourseIcon course={c} size={40} className={cn(dim && "opacity-60")} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="eyebrow">
                Course {n} · {c.level}
              </span>
              {status ? (
                <Pill tone={statusTone[status]}>
                  {done && <CircleCheck size={13} aria-hidden />}
                  {statusLabel[status]}
                </Pill>
              ) : (
                <Skel w={84} h={22} />
              )}
            </div>
            <h3 className={cn("mt-1 text-[17px] leading-snug font-bold tracking-tight sm:text-lg", dim && "text-muted")}>{c.t}</h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={15} aria-hidden /> {hydrated ? `${hours} h` : <Skel w={36} h={13} />}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={15} aria-hidden />
                {!hydrated ? <Skel w={150} h={13} /> : status === "postponed" ? "After you're hired" : row ? `${fmtDate(row.start)} – ${fmtDate(row.end)}` : null}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line px-4 py-3 sm:px-5">
          <div className="flex min-w-40 flex-1 items-center gap-3">
            <ProgressBar value={hydrated ? p.pct : 0} color={done ? "var(--ok)" : undefined} height={6} className="flex-1" />
            <span className="w-10 text-right text-[13px] font-semibold tabular-nums">{hydrated ? `${Math.round(p.pct * 100)}%` : ""}</span>
          </div>
          <Button href={`/courses/${c.slug}`} variant={isCurrent ? "dark" : "secondary"} className="w-full sm:w-32" aria-label={`${cta}: ${c.t}`}>
            {cta}
          </Button>
        </div>
      </div>
    </li>
  );
}
