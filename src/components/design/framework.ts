// The 45-minute system design framework with cumulative timings.
import { framework } from "@/data/raw";

export interface Stage {
  i: number;
  name: string;
  minutes: number;
  hint: string;
  /** minute the stage starts at */
  start: number;
  /** minute the stage ends at */
  end: number;
}

export const stages: Stage[] = framework.reduce<Stage[]>((acc, [name, minutes, hint], i) => {
  const start = acc.length ? acc[acc.length - 1].end : 0;
  acc.push({ i, name, minutes, hint, start, end: start + minutes });
  return acc;
}, []);

export const TOTAL_MIN = stages.length ? stages[stages.length - 1].end : 45;
export const TOTAL_MS = TOTAL_MIN * 60_000;

/** Index of the stage running at this elapsed time (the last stage once time is up). */
export function stageAt(elapsedMs: number) {
  const idx = stages.findIndex((s) => elapsedMs < s.end * 60_000);
  return idx === -1 ? stages.length - 1 : idx;
}

/** 2700000 -> "45:00". Rounds up so the clock shows 45:00 at the start and 0:00 only at the end. */
export function fmtClock(ms: number) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
