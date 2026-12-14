"use client";
import { RotateCcw } from "lucide-react";
import type { Background } from "@/data/types";
import { courseById } from "@/data/courses";
import { courseHours, todayKey } from "@/lib/curriculum";
import { progressActions, useProgress } from "@/lib/progress";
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
  const fineTuning = courseById("p8");
  const ftHours = fineTuning ? courseHours(fineTuning, prefs.bg).total : 0;

  return (
    <Card id="pace" className="scroll-mt-24 p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-bold tracking-tight">Your pace</h2>
        <p className="mt-1 text-sm text-muted">Your plan, dates and study week update as you change these. Saved in this browser.</p>
      </div>
      {!hydrated ? (
        <div className="grid gap-6 xl:grid-cols-2" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <Skel w={140} h={16} />
              <Skel h={52} className="mt-3 rounded-xl" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-x-8 gap-y-7 xl:grid-cols-2">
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
              min={5}
              max={50}
              step={1}
              value={prefs.hpw}
              aria-valuetext={`${prefs.hpw} hours per week`}
              onChange={(e) => set({ hpw: Number(e.target.value) })}
              className="block h-11 w-full cursor-pointer accent-fg"
            />
            <div className="flex justify-between text-[13px] text-muted">
              <span>5 h</span>
              <span>About {(prefs.hpw / 7).toFixed(1)} h a day</span>
              <span>50 h</span>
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
                value={prefs.start || todayKey()}
                onChange={(e) => set({ start: e.target.value })}
                aria-describedby="pace-start-hint"
                className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-[15px] text-fg sm:max-w-60"
              />
              {prefs.start && (
                <button
                  type="button"
                  onClick={() => set({ start: "" })}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg"
                >
                  <RotateCcw size={15} aria-hidden /> Use today
                </button>
              )}
            </div>
            <p id="pace-start-hint" className="mt-2 text-[13px] text-muted">
              {prefs.start ? "Fixed start date. Your plan is counted from this day." : "Starts today. Leave it like this and the plan always counts from today."}
            </p>
          </div>

          <div className="min-w-0">
            <span className="mb-2 block text-sm font-semibold">Fast track</span>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.fast}
              aria-labelledby="pace-fast-label"
              aria-describedby="pace-fast-desc"
              onClick={() => set({ fast: !prefs.fast })}
              className="-mx-2 flex min-h-11 w-[calc(100%+1rem)] items-start gap-3 rounded-xl p-2 text-left transition-colors hover:bg-surface-2"
            >
              <span aria-hidden className={cn("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors", prefs.fast ? "bg-ok" : "bg-muted/40")}>
                <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform", prefs.fast && "translate-x-5")} />
              </span>
              <span className="min-w-0">
                <span id="pace-fast-label" className="block font-semibold">
                  Postpone fine-tuning until after you&apos;re hired
                </span>
                <span id="pace-fast-desc" className="mt-0.5 block text-[13px] text-muted">
                  Moves {fineTuning ? fineTuning.s.toLowerCase() : "fine-tuning"} ({ftHours} h) out of your plan so you reach the job hunt sooner. Take it once you&apos;re working.
                </span>
              </span>
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
