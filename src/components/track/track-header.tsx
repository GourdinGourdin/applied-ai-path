"use client";
import { ArrowRight, Briefcase, CalendarDays, CircleCheck, Clock, Flag, Route } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { brand, portfolio } from "@/data/content";
import { courseById } from "@/data/courses";
import { courses, courseProgress, currentCourse, fmtDate, timeline } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { Button, ProgressBar } from "@/components/ui";
import { useHydrated } from "./hooks";
import { trackProgress } from "./plan";
import { Skel } from "./skeleton";

function monthsLabel(months: number) {
  if (months < 1) return "Under a month";
  const m = Math.round(months);
  return `About ${m} month${m === 1 ? "" : "s"}`;
}

/** Dark header band: what the track is, and the learner's live plan in four numbers. */
export function TrackHeader() {
  const s = useProgress();
  const hydrated = useHydrated();
  const tl = hydrated ? timeline(s.prefs) : null;
  const tp = trackProgress(s);
  const cur = currentCourse(s);
  const curStarted = cur ? courseProgress(cur, s).started : false;
  const applyCourse = courseById("p9");

  const figures: { icon: LucideIcon; label: string; value?: string; sub?: string }[] = [
    { icon: Clock, label: "Total time", value: tl ? `${tl.totalHours} h` : undefined, sub: tl ? `At ${s.prefs.hpw} h a week` : undefined },
    { icon: CalendarDays, label: "Duration", value: tl ? `${Math.ceil(tl.weeks)} weeks` : undefined, sub: tl ? monthsLabel(tl.months) : undefined },
    { icon: Flag, label: "Projected finish", value: tl ? fmtDate(tl.end) : undefined, sub: tl ? `Starting ${fmtDate(tl.start)}` : undefined },
    {
      icon: Briefcase,
      label: "Start applying from",
      value: tl?.applyFrom ? fmtDate(tl.applyFrom) : undefined,
      sub: applyCourse ? `When you reach ${applyCourse.s.toLowerCase()}` : undefined,
    },
  ];

  return (
    <section aria-labelledby="track-title" className="relative overflow-hidden rounded-3xl bg-side text-white ring-1 ring-white/5">
      <div aria-hidden className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-brand/15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/3 size-80 rounded-full bg-white/5 blur-3xl" />
      <div className="relative p-5 sm:p-8 lg:p-10">
        <div className="flex items-center gap-2 text-sm font-semibold text-brand">
          <Route size={16} aria-hidden /> Career track
        </div>
        <h1 id="track-title" className="mt-2 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          {brand.track}
        </h1>
        <p className="mt-3 max-w-3xl text-base text-side-fg sm:text-lg">
          Go from writing Python to landing offers. {courses.length} project-based courses take you through LLM APIs, evals, RAG, agents and MCP, production, fine-tuning,
          AI system design and interviews. You finish with {portfolio.length} portfolio projects that show you can ship.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2 text-[13px] font-medium" aria-label="Track facts">
          <li className="rounded-full bg-white/10 px-3 py-1">{courses.length} courses</li>
          <li className="rounded-full bg-white/10 px-3 py-1">{portfolio.length} portfolio projects</li>
          <li className="rounded-full bg-white/10 px-3 py-1">Beginner to advanced</li>
          <li className="rounded-full bg-white/10 px-3 py-1">Self-paced</li>
        </ul>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 lg:grid-cols-4">
          {figures.map(({ icon: Icon, label, value, sub }) => (
            <div key={label} className="min-w-0 bg-side-active/95 p-4 sm:p-5">
              <dt className="flex items-center gap-1.5 text-[13px] font-medium text-side-fg">
                <Icon size={15} aria-hidden className="shrink-0" />
                {label}
              </dt>
              <dd className="mt-1.5 text-lg leading-tight font-bold tracking-tight tabular-nums sm:text-2xl">{value ?? <Skel w="70%" h={26} className="bg-white/10" />}</dd>
              <dd className="mt-1 text-[13px] text-side-fg">{sub ?? <Skel w="50%" h={14} className="bg-white/10" />}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <CircleCheck size={16} aria-hidden className="text-brand" />
                {hydrated ? `${tp.finished} of ${tp.count} courses completed` : <Skel w={160} h={16} className="bg-white/10" />}
              </span>
              <span className="font-semibold tabular-nums">{hydrated ? `${Math.round(tp.pct * 100)}%` : ""}</span>
            </div>
            <ProgressBar value={hydrated ? tp.pct : 0} color="var(--brand)" className="mt-2 !bg-white/10" height={10} />
          </div>
          {hydrated && cur && (
            <Button href={`/courses/${cur.slug}`} size="lg" className="max-w-full sm:shrink-0">
              <span className="truncate">
                {curStarted ? "Continue" : "Start"}: {cur.s}
              </span>
              <ArrowRight size={18} aria-hidden className="shrink-0" />
            </Button>
          )}
          {hydrated && !cur && (
            <span className="inline-flex h-13 items-center gap-2 rounded-xl bg-ok px-5 font-semibold text-white">
              <CircleCheck size={18} aria-hidden /> Track complete
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
