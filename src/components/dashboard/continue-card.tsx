"use client";
import { Clock, MessageSquare, Play, Zap } from "lucide-react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { courseHours, courseProgress, nextUp, planCourses, totalXp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { ArtSummit } from "@/components/illustrations";
import { Button, ProgressBar } from "@/components/ui";
import { fmtNum, kindLabel, pad2 } from "./bits";

const shell = "ink-lines relative overflow-hidden rounded-xl bg-ink p-6 text-ink-fg sm:p-8";
const TRACK = "rgba(255,255,255,.12)";

/** Ink banner that sends the learner back into the current course. */
export function ContinueCard({ s, course }: { s: ProgressState; course?: Course }) {
  if (!course) return <FinishedCard s={s} />;
  const p = courseProgress(course, s);
  const h = courseHours(course, s.prefs.bg, s.prefs.track);
  const next = nextUp(s, 1)[0];
  const n = pad2(courseNumber(course));
  const pct = Math.round(p.pct * 100);
  const left = Math.max(1, Math.round(h.total * (1 - p.pct)));

  return (
    <section aria-labelledby="continue-title" className={shell}>
      <div className="flex items-center gap-8">
        <div className="min-w-0 flex-1">
          <p className="eyebrow !text-ink-muted">
            Course {n} · {course.level}
            {!p.started && <span className="ml-2 rounded-md bg-accent px-1.5 py-0.5 tracking-normal normal-case text-accent-ink">{n === "00" ? "Start here" : "Up next"}</span>}
          </p>
          <h3 id="continue-title" className="mt-2 text-2xl font-bold leading-tight tracking-tight text-balance sm:text-[28px]">
            {course.t}
          </h3>

          {p.started ? (
            <div className="mt-5 max-w-lg">
              <div className="flex items-center gap-3">
                <ProgressBar value={p.pct} track={TRACK} className="flex-1" />
                <span className="text-sm font-bold tabular-nums">{pct}%</span>
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-muted">
                <Clock size={15} aria-hidden /> About {left} h to go · {p.done} of {p.total} items done
              </p>
            </div>
          ) : (
            <>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-fg/85">{course.goal}</p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} aria-hidden /> About {h.total} h
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap size={15} aria-hidden /> {fmtNum(p.xpTotal)} XP
                </span>
              </p>
            </>
          )}

          {next && (
            <p className="mt-4 border-t border-white/10 pt-4 text-sm text-ink-muted">
              Next up · {kindLabel[next.kind]}: <span className="font-semibold text-ink-fg">{next.label}</span>
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={`/courses/${course.slug}/learn`} className="w-full sm:w-auto">
              <Play size={16} aria-hidden /> {p.started ? "Continue learning" : `Start course ${n}`}
            </Button>
            <Button href="/practice" variant="inverse" className="flex-1 sm:flex-none">
              Practice
            </Button>
            <Button href="/track" variant="inverse" className="flex-1 sm:flex-none">
              Course plan
            </Button>
          </div>
        </div>
        <div className="hidden shrink-0 md:block" aria-hidden>
          <ArtSummit size={150} />
        </div>
      </div>
    </section>
  );
}

function FinishedCard({ s }: { s: ProgressState }) {
  const n = planCourses(s.prefs).length;
  return (
    <section aria-labelledby="continue-title" className={shell}>
      <div className="flex items-center gap-8">
        <div className="min-w-0 flex-1">
          <p className="eyebrow !text-ink-muted">Career track · Complete</p>
          <h3 id="continue-title" className="mt-2 text-2xl font-bold leading-tight tracking-tight sm:text-[28px]">
            You finished the whole track
          </h3>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-fg/85">
            All {n} courses complete, with {fmtNum(totalXp(s))} XP earned. Keep your answers sharp with interview practice and keep shipping to your portfolio while you apply.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/practice" className="w-full sm:w-auto">
              <MessageSquare size={16} aria-hidden /> Practice interviews
            </Button>
            <Button href="/projects" variant="inverse" className="flex-1 sm:flex-none">
              Review projects
            </Button>
            <Button href="/track" variant="inverse" className="flex-1 sm:flex-none">
              Course plan
            </Button>
          </div>
        </div>
        <div className="hidden shrink-0 md:block" aria-hidden>
          <ArtSummit size={150} />
        </div>
      </div>
    </section>
  );
}
