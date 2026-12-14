"use client";
import Link from "next/link";
import { CheckCircle2, Clock, Zap } from "lucide-react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { courseHours, courseProgress } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { CourseIcon } from "./course-icon";
import { LevelBadge, ProgressBar, cn } from "./ui";

/**
 * Catalog course card: eyebrow, title, level, description, skill tags, then a footer
 * with progress (or hours/XP) and the action. The whole card is one link.
 */
export function CourseCard({ course, className, compact }: { course: Course; className?: string; compact?: boolean }) {
  const s = useProgress();
  const h = courseHours(course, s.prefs.bg, s.prefs.track);
  const p = courseProgress(course, s);
  const cta = p.finished ? "Review" : p.started ? "Continue" : "Start course";
  return (
    <Link
      href={`/courses/${course.slug}`}
      className={cn(
        "group flex h-full flex-col rounded-lg border border-line bg-surface shadow-card transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-lift",
        className,
      )}
    >
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="eyebrow">Course {String(courseNumber(course)).padStart(2, "0")}</div>
          <CourseIcon course={course} size={compact ? 34 : 40} />
        </div>
        <h3 className="-mt-1 text-lg font-bold leading-snug tracking-tight group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{course.t}</h3>
        <LevelBadge level={course.level} className="mt-2" />
        {!compact && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted">{course.summary}</p>}
        {!compact && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {course.skills.slice(0, 3).map((sk) => (
              <span key={sk} className="rounded-md bg-surface-2 px-2 py-0.5 text-[13px] font-semibold text-fg">
                {sk}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-4 border-t border-line px-5 py-4 sm:px-6">
        {p.started ? (
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {p.finished ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ok">
                <CheckCircle2 size={17} /> Completed
              </span>
            ) : (
              <>
                <span className="flex-1" aria-hidden>
                  <ProgressBar value={p.pct} />
                </span>
                <span className="text-sm font-semibold tabular-nums">{Math.round(p.pct * 100)}%</span>
              </>
            )}
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} /> {h.total} h
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap size={15} /> {p.xpTotal.toLocaleString("en-US")} XP
            </span>
          </div>
        )}
        <span
          className={cn(
            "inline-flex h-9 shrink-0 items-center rounded-md px-3.5 text-sm font-semibold transition-colors",
            p.started && !p.finished ? "bg-accent text-accent-ink group-hover:bg-accent-hover" : "border-2 border-fg text-fg group-hover:bg-fg/5",
          )}
        >
          {cta}
        </span>
      </div>
    </Link>
  );
}
