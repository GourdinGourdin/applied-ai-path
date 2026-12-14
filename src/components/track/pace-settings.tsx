"use client";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import type { Background } from "@/data/types";
import { courseById, courseNumber } from "@/data/courses";
import { courseHours, todayKey } from "@/lib/curriculum";
import { HPW_MAX, HPW_MIN, progressActions, useProgress } from "@/lib/progress";
import { Card, cn } from "@/components/ui";
import { useHydrated } from "./hooks";
import { Segmented } from "./segmented";
import { Skel } from "./skeleton";

const backgrounds: { value: Background; label: string }[] = [
  { value: "new", label: "New to coding" },
  { value: "some", label: "Can code a bit" },
  { value: "dev", label: "Professional dev" },
];

const bgHint: Record<Background, string> = {
  new: "You get the full programming foundations and more time for every build.",
  some: "You skip the absolute basics but still do the Python, SQL and tooling work.",
  dev: "You skim the foundations and spend your hours on the AI-specific courses.",
};

/** Learner pace: background, hours a week, start date and fast track. Changes save instantly. */
export function PaceSettings() {
  const s = useProgress();
  const hydrated = useHydrated();
  const { prefs } = s;
  const set = progressActions.setPrefs;
  // What the date field holds while it is being edited. A half-cleared field reads as "", which would
  // otherwise save "start today" and snap the field back to today's date in the middle of typing.
  const [startDraft, setStartDraft] = useState<string | null>(null);
  const fineTuning = courseById("p8");
  const ftHours = fineTuning ? courseHours(fineTuning, prefs.bg, prefs.track).total : 0;

  return (
    <Card id="pace" className="scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <div className="eyebrow">Settings</div>
          <h2 className="mt-1 text-lg font-bold tracking-tight">Your pace</h2>
        </div>
        <p className="text-[13px] text-muted">Your plan, dates and study week update as you change these. Saved in this browser.</p>
      </div>
      {!hydrated ? (
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-2" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <Skel w={140} h={16} />
              <Skel h={44} className="mt-3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-x-10 gap-y-7 p-5 sm:p-6 lg:grid-cols-2">
          <div className="min-w-0">
            <Segmented label="Your background" value={prefs.bg} options={backgrounds} onChange={(bg) => set({ bg })} stretch />
            <p className="mt-2 text-[13px] text-muted">{bgHint[prefs.bg]}</p>
          </div>

          <div className="min-w-0">
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <label htmlFor="pace-hpw" className="text-sm font-semibold">
                Hours per week
              </label>
              <output htmlFor="pace-hpw" className="text-lg font-bold tabular-nums">
                {prefs.hpw} h
              </output>
            </div>
            <input
              id="pace-hpw"
              type="range"
              min={HPW_MIN}
              max={HPW_MAX}
              step={1}
              value={prefs.hpw}
              aria-valuetext={`${prefs.hpw} hours per week`}
              onChange={(e) => set({ hpw: Number(e.target.value) })}
              className="block h-10 w-full cursor-pointer accent-accent"
            />
            <div className="flex justify-between text-[13px] text-muted tabular-nums">
              <span>{HPW_MIN} h</span>
              <span>About {(prefs.hpw / 7).toFixed(1)} h a day</span>
              <span>{HPW_MAX} h</span>
            </div>
          </div>

          <div className="min-w-0">
            <label htmlFor="pace-start" className="mb-2 block text-sm font-semibold">
              Start date
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="pace-start"
                type="date"
                value={startDraft ?? (prefs.start || todayKey())}
                onChange={(e) => {
                  const v = e.target.value;
                  setStartDraft(v);
                  if (v) set({ start: v });
                }}
                onBlur={() => setStartDraft(null)}
                aria-describedby="pace-start-hint"
                className="h-10 min-w-0 flex-1 rounded-md border border-line-strong bg-surface px-3 text-[15px] text-fg sm:max-w-56"
              />
              {prefs.start && (
                <button
                  type="button"
                  onClick={() => set({ start: "" })}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg"
                >
                  <RotateCcw size={15} aria-hidden /> Use today
                </button>
              )}
            </div>
            <p id="pace-start-hint" className="mt-2 text-[13px] text-muted">
              {prefs.start ? "Fixed start date. Your original plan counts from this day; whatever is left is planned from today." : "Starts today. Leave it like this and the plan always counts from today."}
            </p>
          </div>

          <div className="min-w-0">
            <span className="mb-2 block text-sm font-semibold">Fast track</span>
            <div className="flex items-start gap-3">
              <button
                type="button"
                id="pace-fast"
                role="switch"
                aria-checked={prefs.fast}
                aria-labelledby="pace-fast-label"
                aria-describedby="pace-fast-desc"
                onClick={() => set({ fast: !prefs.fast })}
                className="grid h-10 shrink-0 place-items-center rounded-md px-0.5"
              >
                <span
                  aria-hidden
                  className={cn("relative h-6 w-11 rounded-full border transition-colors", prefs.fast ? "border-fg bg-fg" : "border-line-strong bg-surface-3")}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 left-0.5 size-[18px] rounded-full shadow-card transition-transform",
                      prefs.fast ? "translate-x-5 bg-surface" : "border border-line-strong bg-surface",
                    )}
                  />
                </span>
              </button>
              <div className="min-w-0 pt-2">
                <label id="pace-fast-label" htmlFor="pace-fast" className="block cursor-pointer text-[15px] leading-snug font-semibold">
                  Postpone fine-tuning until after you&apos;re hired
                </label>
                <span id="pace-fast-desc" className="mt-0.5 block text-[13px] text-muted">
                  Moves course {fineTuning ? String(courseNumber(fineTuning)).padStart(2, "0") : "08"}, {fineTuning ? fineTuning.s.toLowerCase() : "fine-tuning"} ({ftHours} h), out of
                  your plan so you reach the job hunt sooner.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
