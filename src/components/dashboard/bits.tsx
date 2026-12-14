"use client";
// Small helpers shared by the dashboard widgets.
import { useSyncExternalStore, type ReactNode } from "react";
import { courseById } from "@/data/courses";
import type { ItemKind, Resource } from "@/data/types";
import { fmtH, parseDay } from "@/lib/curriculum";
import { cn } from "@/components/ui";

const noopSubscribe = () => () => {};

/**
 * False during the server prerender and hydration, true afterwards.
 * Anything that reads the clock or localStorage renders only once this is true.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

export const kindLabel: Record<ItemKind, string> = {
  topic: "Concept",
  resource: "Learn",
  exercise: "Practice",
  project: "Project",
  exit: "Self-test",
  question: "Interview question",
};

/** The resource behind an item id like "p5-r3", if it is one. */
export function resourceFor(id: string): Resource | undefined {
  const m = /^(p\d+)-r(\d+)$/.exec(id);
  return m ? courseById(m[1])?.res[Number(m[2])] : undefined;
}

export const fmtDuration = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : `${fmtH(h)} h`);

export const fmtNum = (n: number) => n.toLocaleString("en-US");

/** Longest run of consecutive days with XP in the log. */
export function bestStreak(log: Record<string, number>) {
  const days = Object.keys(log)
    .filter((k) => log[k] > 0)
    .sort();
  let best = 0;
  let run = 0;
  let prev = 0;
  for (const k of days) {
    const t = parseDay(k).getTime();
    run = prev && Math.round((t - prev) / 86_400_000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}

/** Heading row used at the top of every dashboard card. */
export function CardHead({ id, title, sub, action, className }: { id: string; title: ReactNode; sub?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-x-4 gap-y-2", className)}>
      <div className="min-w-0">
        <h2 id={id} className="text-lg font-bold tracking-tight">
          {title}
        </h2>
        {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export const textLink = "inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline";
