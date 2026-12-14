"use client";
import Link from "next/link";
import { CheckCircle2, Clock, ListChecks, Zap } from "lucide-react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { courseHours, courseProgress } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { CourseIcon } from "./course-icon";
import { LevelBadge, Pill, ProgressBar, cn } from "./ui";

/** Catalog-style course card. The whole card links to the course page. */
export function CourseCard({ course, className, compact }: { course: Course; className?: string; compact?: boolean }) {
  const s = useProgress();
  const h = courseHours(course, s.prefs.bg);
  const p = courseProgress(course, s);
  const cta = p.finished ? "Review" : p.started ? "Continue" : "Start course";
  return (
    <Link
      href={`/courses/${course.slug}`}
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-fg/30 hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,.25)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <CourseIcon course={course} />
        {p.finished ? (
          <Pill tone="ok">
            <CheckCircle2 size={14} /> Completed
          </Pill>
        ) : (
          <span className="text-[13px] font-medium text-muted">Course {courseNumber(course)}</span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight">{course.t}</h3>
      {!compact && <p className="mt-1.5 line-clamp-2 text-[15px] text-muted">{course.summary}</p>}
      {!compact && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {course.skills.slice(0, 3).map((sk) => (
            <Pill key={sk} tone="outline">
              {sk}
            </Pill>
          ))}
        </div>
      )}
      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
          <LevelBadge level={course.level} />
          <span className="inline-flex items-center gap-1">
            <Clock size={14} /> {h.total} h
          </span>
          <span className="inline-flex items-center gap-1">
            <Zap size={14} /> {p.xpTotal.toLocaleString("en-US")} XP
          </span>
          {!compact && (
            <span className="inline-flex items-center gap-1">
              <ListChecks size={14} /> {p.total} items
            </span>
          )}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar value={p.pct} color={course.color} className="flex-1" />
          <span className="w-10 text-right text-[13px] font-semibold tabular-nums">{Math.round(p.pct * 100)}%</span>
        </div>
        <div className="mt-3 text-sm font-semibold underline-offset-4 group-hover:underline">{cta} →</div>
      </div>
    </Link>
  );
}
