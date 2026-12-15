"use client";
import { useId, useRef, type KeyboardEvent } from "react";
import { CalendarDays, Check, Clock, FolderGit2, Layers } from "lucide-react";
import type { Track } from "@/data/types";
import { TRACKS, courseHours, planCourses } from "@/lib/curriculum";
import { projectsFor } from "@/components/projects/data";
import { progressActions, useProgress, type Prefs } from "@/lib/progress";
import { cn } from "@/components/ui";
import { useHydrated } from "./hooks";

const ORDER: Track[] = ["sprint", "full"];

/** Hours, weeks and project count for a track at the learner's background and pace (fast track drops p8 and its project). */
export function trackStats(track: Track, prefs: Prefs) {
  const list = planCourses({ ...prefs, track });
  const inPlan = new Set(list.map((c) => c.id));
  const hours = list.reduce((a, c) => a + courseHours(c, prefs.bg, track).total, 0);
  const projects = projectsFor(track).portfolio.filter((e) => e.parts.some((c) => inPlan.has(c.id))).length;
  const weeks = hours / Math.max(1, prefs.hpw);
  return { hours, weeks, months: weeks / 4.345, projects, courses: list.length };
}

/** Arrow keys move between radios and select, like native radio buttons. Returns -1 for other keys. */
function nextIndex(key: string, i: number, n: number) {
  if (key === "ArrowRight" || key === "ArrowDown") return (i + 1) % n;
  if (key === "ArrowLeft" || key === "ArrowUp") return (i - 1 + n) % n;
  if (key === "Home") return 0;
  if (key === "End") return n - 1;
  return -1;
}

/**
 * Two career-track cards: the 3-month sprint and the full program.
 * Choosing one only changes what counts toward hours and progress; ticks are shared.
 * A radio group with a roving tab stop: Tab reaches the selected card, arrow keys switch.
 */
export function TrackPicker({ className }: { className?: string }) {
  const s = useProgress();
  const hydrated = useHydrated();
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = hydrated ? s.prefs.track : null;
  const tabStop = Math.max(0, ORDER.findIndex((t) => t === selected));

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const next = nextIndex(e.key, i, ORDER.length);
    if (next < 0) return;
    e.preventDefault();
    progressActions.setPrefs({ track: ORDER[next] });
    refs.current[next]?.focus();
  }

  return (
    <section aria-labelledby="track-picker-title" className={className}>
      <div className="mb-4">
        <h2 id="track-picker-title" className="flex items-center gap-2 text-[22px] font-bold tracking-tight">
          <Layers size={20} aria-hidden /> Choose your track
        </h2>
        <p className="mt-1 text-[15px] text-muted">Same courses, two depths. Switch any time: everything you have completed carries over.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2" role="radiogroup" aria-labelledby="track-picker-title">
        {ORDER.map((t, i) => {
          const meta = TRACKS[t];
          const st = trackStats(t, s.prefs);
          const on = selected === t;
          const id = `${uid}-${t}`;
          return (
            <button
              key={t}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-labelledby={t === "sprint" ? `${id}-name ${id}-tag` : `${id}-name`}
              aria-describedby={`${id}-blurb ${id}-stats`}
              tabIndex={i === tabStop ? 0 : -1}
              onClick={() => progressActions.setPrefs({ track: t })}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                "group relative flex flex-col rounded-lg border bg-surface p-5 text-left shadow-card transition-[border-color,box-shadow] sm:p-6",
                on ? "border-fg ring-1 ring-inset ring-fg" : "border-line hover:border-line-strong hover:shadow-lift",
              )}
            >
              {t === "sprint" && (
                <span id={`${id}-tag`} className="absolute top-4 right-4 rounded-md bg-accent-soft px-2 py-0.5 text-xs font-bold text-accent-text">
                  Recommended
                </span>
              )}
              <span className="eyebrow">Career track</span>
              <span id={`${id}-name`} className="mt-1 text-lg font-bold tracking-tight">
                Applied AI Engineer · {meta.name}
              </span>
              <span id={`${id}-blurb`} className="mt-2 text-[15px] leading-relaxed text-muted">
                {meta.blurb}
              </span>
              <span id={`${id}-stats`} className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-medium text-fg">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} aria-hidden /> {hydrated ? `${st.hours.toLocaleString("en-US")} h` : "…"}
                  <span className="sr-only">, </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={15} aria-hidden /> {hydrated ? `${Math.ceil(st.weeks)} weeks at ${s.prefs.hpw} h a week` : "…"}
                  <span className="sr-only">, </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FolderGit2 size={15} aria-hidden /> {hydrated ? `${st.projects} portfolio projects` : "…"}
                </span>
              </span>
              <span aria-hidden className="mt-5 flex items-center justify-between border-t border-line pt-4">
                <span className={cn("inline-flex items-center gap-2 text-sm font-semibold", on ? "text-ok" : "text-muted")}>
                  {on ? (
                    <>
                      <Check size={17} /> Your current track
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
