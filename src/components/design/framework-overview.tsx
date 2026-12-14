"use client";
import { useState } from "react";
import { Card, Eyebrow, cn } from "@/components/ui";
import { TOTAL_MIN, stages } from "./framework";

/** Neutral tones that alternate along the bar. The active stage is the only accent. */
export const stageTones = [
  "bg-ink text-ink-fg",
  "bg-ink-3 text-ink-fg dark:bg-line-strong",
  "bg-ink-2 text-ink-fg dark:bg-surface-3",
  "bg-surface-3 text-fg dark:bg-ink-3",
];
export const stageTone = (i: number, active: boolean) => (active ? "bg-accent text-accent-ink" : stageTones[i % stageTones.length]);

const boundaries = [0, ...stages.map((s) => s.end)];

/** Segmented bar: each stage's share of the interview, numbered to match the legend, with minute ticks below. */
export function FrameworkBar({ active }: { active?: number }) {
  return (
    <div aria-hidden>
      <div className="flex h-10 gap-[2px] overflow-hidden rounded-md">
        {stages.map((s) => (
          <div
            key={s.name}
            title={`${s.name}: ${s.minutes} min`}
            style={{ flexGrow: s.minutes, flexBasis: 0 }}
            className={cn("grid min-w-0 place-items-center text-sm font-bold tabular-nums transition-colors", stageTone(s.i, s.i === active))}
          >
            {s.i + 1}
          </div>
        ))}
      </div>
      <div className="relative mt-1 h-6">
        {boundaries.map((m, i) => {
          const first = i === 0;
          const last = i === boundaries.length - 1;
          return (
            <div key={m} className="absolute top-0" style={{ left: `${(m / TOTAL_MIN) * 100}%` }}>
              <span className={cn("absolute top-0 h-1.5 w-px bg-line-strong", last && "-translate-x-px")} />
              <span
                className={cn(
                  "absolute top-2 font-mono text-[11px] whitespace-nowrap text-muted tabular-nums",
                  first ? "left-0" : last ? "right-0" : "hidden -translate-x-1/2 sm:block",
                )}
              >
                {m}
                {(first || last) && " min"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FrameworkOverview() {
  const [active, setActive] = useState(0);
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <Eyebrow>
          {stages.length} stages · {TOTAL_MIN} minutes
        </Eyebrow>
        <span className="text-sm text-muted">Select a stage to highlight it</span>
      </div>
      <FrameworkBar active={active} />
      <ol className="mt-4 grid gap-x-6 gap-y-1 md:grid-cols-2">
        {stages.map((s) => {
          const on = s.i === active;
          return (
            <li key={s.name} className="min-w-0">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setActive(s.i)}
                className={cn("flex w-full gap-3 rounded-md px-3 py-2.5 text-left transition-colors", on ? "bg-surface-2" : "hover:bg-surface-2")}
              >
                <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold tabular-nums transition-colors", stageTone(s.i, on))}>
                  {s.i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="font-semibold leading-snug">{s.name}</span>
                    <span className="text-sm font-semibold whitespace-nowrap tabular-nums">
                      {s.minutes} min
                      <span className="font-mono text-xs font-normal text-muted">
                        {" "}
                        {s.start}–{s.end}
                      </span>
                    </span>
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-muted">{s.hint}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
