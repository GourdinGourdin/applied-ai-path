"use client";
import { CalendarDays, Check, Clock, FolderGit2, Layers } from "lucide-react";
import type { Track } from "@/data/types";
import { TRACKS, courseHours, planCourses } from "@/lib/curriculum";
import { projectsFor } from "@/components/projects/data";
import { progressActions, useProgress } from "@/lib/progress";
import { cn } from "@/components/ui";
import { useHydrated } from "./hooks";

const ORDER: Track[] = ["sprint", "full"];

/** Hours, weeks and project count for a track at the learner's background and pace. */
export function trackStats(track: Track, prefs: ReturnType<typeof useProgress>["prefs"]) {
  const list = planCourses({ ...prefs, track });
  const hours = list.reduce((a, c) => a + courseHours(c, prefs.bg, track).total, 0);
  const projects = projectsFor(track).portfolio.length;
  const weeks = hours / Math.max(1, prefs.hpw);
  return { hours, weeks, months: weeks / 4.345, projects, courses: list.length };
}

/**
 * Two career-track cards: the 3-month sprint and the full program.
 * Choosing one only changes what counts toward hours and progress; ticks are shared.
 */
export function TrackPicker({ className }: { className?: string }) {
  const s = useProgress();
  const hydrated = useHydrated();
  const selected = hydrated ? s.prefs.track : null;
  return (
    <section aria-labelledby="track-picker-title" className={className}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="track-picker-title" className="flex items-center gap-2 text-[22px] font-bold tracking-tight">
            <Layers size={20} aria-hidden /> Choose your track
          </h2>
          <p className="mt-1 text-[15px] text-muted">Same courses, two depths. Switch any time: everything you have ticked carries over.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2" role="radiogroup" aria-label="Career track">
        {ORDER.map((t) => {
          const meta = TRACKS[t];
          const st = trackStats(t, s.prefs);
          const on = selected === t;
          return (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => progressActions.setPrefs({ track: t })}
              className={cn(
                "group relative flex flex-col rounded-lg border bg-surface p-5 text-left shadow-card transition-[border-color,box-shadow] sm:p-6",
                on ? "border-fg ring-1 ring-inset ring-fg" : "border-line hover:border-line-strong hover:shadow-lift",
              )}
            >
              {t === "sprint" && <span className="absolute right-4 top-4 rounded-md bg-accent-soft px-2 py-0.5 text-xs font-bold text-accent-text">Recommended</span>}
              <span className="eyebrow">Career track</span>
              <span className="mt-1 text-lg font-bold tracking-tight">Applied AI Engineer · {meta.name}</span>
              <span className="mt-2 text-[15px] leading-relaxed text-muted">{meta.blurb}</span>
              <span className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-medium text-fg">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} aria-hidden /> {hydrated ? `${st.hours} h` : "…"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={15} aria-hidden /> {hydrated ? `${Math.ceil(st.weeks)} weeks at ${s.prefs.hpw} h/week` : "…"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FolderGit2 size={15} aria-hidden /> {st.projects} portfolio projects
                </span>
              </span>
              <span className="mt-5 flex items-center justify-between border-t border-line pt-4">
                <span className={cn("inline-flex items-center gap-2 text-sm font-semibold", on ? "text-ok" : "text-muted")}>
                  {on ? (
                    <>
                      <Check size={17} aria-hidden /> Your current track
                    </>
                  ) : (
                    "Not selected"
                  )}
                </span>
                {!on && (
                  <span className="inline-flex h-9 items-center rounded-md border-2 border-fg px-3.5 text-sm font-semibold text-fg group-hover:bg-fg/5">Switch to this track</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
