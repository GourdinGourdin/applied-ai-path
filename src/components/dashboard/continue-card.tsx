"use client";
import Link from "next/link";
import { ArrowRight, MessageSquare, Play, Trophy } from "lucide-react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { courseHours, courseProgress, nextUp, planCourses, totalXp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { CourseIcon } from "@/components/course-icon";
import { Button, ProgressBar } from "@/components/ui";
import { fmtNum, kindLabel } from "./bits";

const shell = "relative isolate flex h-full flex-col overflow-hidden rounded-2xl bg-[#111318] p-6 text-white ring-1 ring-white/10 sm:p-8";
const ghostLink =
  "inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 text-base font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/10";

/** The big "pick up where you left off" card. Shows a congratulations card once the track is done. */
export function ContinueCard({ s, course }: { s: ProgressState; course?: Course }) {
  if (!course) return <FinishedCard s={s} />;
  const p = courseProgress(course, s);
  const h = courseHours(course, s.prefs.bg);
  const next = nextUp(s, 1)[0];
  const n = courseNumber(course);
  const pct = Math.round(p.pct * 100);
  const cta = p.started ? "Continue" : `Start course ${n}`;
  const kicker = p.started ? "Continue learning" : n === 0 ? "Start here" : "Up next";

  return (
    <section aria-labelledby="continue-title" className={shell}>
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-28 -z-10 size-80 rounded-full opacity-35 blur-3xl" style={{ background: course.color }} />
      <div className="flex items-start gap-4">
        <CourseIcon course={course} size={56} className="rounded-2xl" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-white/60">
            {kicker} · Course {n} · {course.level}
          </p>
          <h2 id="continue-title" className="mt-1 text-2xl font-bold leading-tight tracking-tight sm:text-[28px]">
            {course.t}
          </h2>
        </div>
      </div>

      {!p.started && <p className="mt-4 max-w-xl text-[15px] text-white/70">{course.goal}</p>}

      <div className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold">{pct}% complete</span>
          <span className="tabular-nums text-white/60">
            {fmtNum(p.xpEarned)} / {fmtNum(p.xpTotal)} XP
          </span>
        </div>
        <ProgressBar value={p.pct} color="var(--brand)" className="mt-2 !bg-white/10" height={10} />
        <p className="mt-2 text-[13px] text-white/60">
          {p.done} of {p.total} items done · about {h.total} h for the whole course
        </p>
      </div>

      {next && (
        <div className="mt-5 rounded-xl bg-white/[0.06] p-4 ring-1 ring-white/10">
          <p className="text-[13px] font-semibold text-brand">Next up · {kindLabel[next.kind]}</p>
          <p className="mt-1 line-clamp-2 font-semibold leading-snug">{next.label}</p>
        </div>
      )}

      <div className="mt-auto flex flex-col gap-3 pt-6 sm:flex-row">
        <Button href={`/courses/${course.slug}`} size="lg">
          <Play size={16} aria-hidden /> {cta}
        </Button>
        <Link href="/track" className={ghostLink}>
          See your plan
        </Link>
      </div>
    </section>
  );
}

function FinishedCard({ s }: { s: ProgressState }) {
  const n = planCourses(s.prefs).length;
  return (
    <section aria-labelledby="continue-title" className={shell}>
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-28 -z-10 size-80 rounded-full bg-brand/25 blur-3xl" />
      <span className="grid size-14 place-items-center rounded-2xl bg-brand text-brand-ink" aria-hidden>
        <Trophy size={28} />
      </span>
      <h2 id="continue-title" className="mt-5 text-2xl font-bold leading-tight tracking-tight sm:text-[28px]">
        You finished the whole track
      </h2>
      <p className="mt-3 max-w-xl text-[15px] text-white/70">
        All {n} courses complete, with {fmtNum(totalXp(s))} XP earned. Keep your answers sharp with interview practice, and keep shipping to your portfolio while you apply.
      </p>
      <div className="mt-auto flex flex-col gap-3 pt-6 sm:flex-row">
        <Button href="/practice" size="lg">
          <MessageSquare size={16} aria-hidden /> Practice interviews
        </Button>
        <Link href="/projects" className={ghostLink}>
          Review projects <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
