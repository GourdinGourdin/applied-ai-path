"use client";
import { ArrowRight, ChartGantt, CircleCheck, SlidersHorizontal } from "lucide-react";
import { courseById, courseNumber } from "@/data/courses";
import { TRACKS, courses, courseProgress, currentCourse, fmtDate, parseDay, slipLabel, timeline, todayKey } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { ArtLayers } from "@/components/illustrations";
import { Button, Card, PageHero, ProgressBar } from "@/components/ui";
import { useHydrated } from "./hooks";
import { trackProgress } from "./plan";
import { Skel } from "./skeleton";

const nn = (n: number) => String(n).padStart(2, "0");

function monthsLabel(months: number) {
  if (months < 1) return "Under a month";
  const m = Math.round(months);
  return `About ${m} month${m === 1 ? "" : "s"}`;
}

/** Ink banner for the career track with the one primary action: continue (or start) the current course. */
export function TrackHero() {
  const s = useProgress();
  const hydrated = useHydrated();
  const cur = currentCourse(s);
  // Same wording as the dashboard's continue card: "Continue" only once the current course itself has a tick.
  const started = cur ? courseProgress(cur, s).started : false;

  let action;
  if (!hydrated) action = <span aria-hidden className="inline-block h-11 w-52 rounded-md bg-ink-2" />;
  else if (!cur)
    action = (
      <span className="inline-flex h-11 items-center gap-2 rounded-md bg-ink-2 px-5 font-semibold text-ink-fg">
        <CircleCheck size={18} aria-hidden className="text-ok" /> Track complete
      </span>
    );
  else
    action = (
      <Button href={`/courses/${cur.slug}`} aria-label={`${started ? "Continue" : "Start"} course ${nn(courseNumber(cur))}: ${cur.t}`}>
        {started ? "Continue" : "Start"} course {nn(courseNumber(cur))}
        <ArrowRight size={18} aria-hidden />
      </Button>
    );

  return (
    <PageHero
      eyebrow="Career track"
      title="Applied AI Engineer"
      tag={hydrated ? TRACKS[s.prefs.track].name : "Zero to job ready"}
      art={<ArtLayers />}
      actions={
        <>
          {action}
          <Button href="#timeline" variant="inverse">
            <ChartGantt size={16} aria-hidden /> See timeline
          </Button>
          <Button href="#pace" variant="inverse">
            <SlidersHorizontal size={16} aria-hidden /> Change pace
          </Button>
        </>
      }
    >
      Go from writing Python to landing offers. {courses.length} project-based courses cover LLM APIs, evals, RAG, agents and MCP, production, fine-tuning, AI system
      design and interviews. Take the 3-month sprint, or the full program for depth.
    </PageHero>
  );
}

const weeksLeft = (w: number) => {
  const n = Math.max(1, Math.ceil(w));
  return `${n} ${n === 1 ? "week" : "weeks"} left`;
};

/** Five key figures of the learner's live plan, plus overall progress. Clock-dependent values wait for hydration. */
export function KeyFigures() {
  const s = useProgress();
  const hydrated = useHydrated();
  const tl = hydrated ? timeline(s.prefs, undefined, s) : null;
  const tp = trackProgress(s);
  const applyCourse = courseById("p9");

  const figures: { label: string; value?: string; sub?: string }[] = [
    { label: "Total time", value: tl ? `${tl.totalHours} h` : undefined, sub: tl ? `At ${s.prefs.hpw} h a week` : undefined },
    {
      label: "Duration",
      value: tl ? `${Math.ceil(tl.weeks)} weeks` : undefined,
      sub: tl ? (tl.complete ? "Track complete" : tl.remainingHours < tl.totalHours ? weeksLeft(tl.remainingWeeks) : monthsLabel(tl.months)) : undefined,
    },
    {
      label: tl?.complete ? "Finished" : "Projected finish",
      value: tl ? fmtDate(tl.end) : undefined,
      sub: tl ? (slipLabel(tl.slipDays) ?? (tl.from < tl.start || tl.start < parseDay(todayKey()) ? `Started ${fmtDate(tl.from)}` : `Starting ${fmtDate(tl.start)}`)) : undefined,
    },
    {
      label: "Start applying",
      value: tl?.applyFrom ? fmtDate(tl.applyFrom) : undefined,
      sub: tl && applyCourse ? `When you reach course ${nn(courseNumber(applyCourse))}` : undefined,
    },
    { label: "Courses completed", value: hydrated ? `${tp.finished} of ${tp.count}` : undefined, sub: hydrated ? `${tp.done} of ${tp.total} items completed` : undefined },
  ];

  return (
    <Card className="overflow-hidden">
      <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-5">
        {figures.map(({ label, value, sub }, i) => (
          <div key={label} className={i === figures.length - 1 ? "col-span-2 min-w-0 bg-surface p-4 sm:p-5 lg:col-span-1" : "min-w-0 bg-surface p-4 sm:p-5"}>
            <dt className="eyebrow">{label}</dt>
            <dd className="mt-1.5 text-lg leading-tight font-bold tracking-tight tabular-nums sm:text-xl">{value ?? <Skel w="70%" h={24} />}</dd>
            <dd className="mt-1 text-[13px] text-muted">{sub ?? <Skel w="55%" h={13} />}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center gap-4 border-t border-line px-4 py-3.5 sm:px-5">
        <span className="shrink-0 text-sm font-semibold">Overall progress</span>
        <ProgressBar value={hydrated ? tp.pct : 0} className="flex-1" />
        <span className="w-10 shrink-0 text-right text-sm font-semibold tabular-nums">{hydrated ? `${Math.round(tp.pct * 100)}%` : ""}</span>
      </div>
    </Card>
  );
}
