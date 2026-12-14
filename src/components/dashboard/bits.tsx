"use client";
// Small helpers shared by the dashboard widgets.
import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { courseById } from "@/data/courses";
import type { ItemKind, Resource } from "@/data/types";
import { fmtH, parseDay } from "@/lib/curriculum";
import { Card, cn } from "@/components/ui";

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

export const plural = (n: number, one: string, many = `${one}s`) => `${fmtNum(n)} ${n === 1 ? one : many}`;

/** "COURSE 05" style number. */
export const pad2 = (n: number) => String(n).padStart(2, "0");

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

/** Heading text that links somewhere, with a trailing chevron: "Learn ›", "My activity ›". */
export function HeadLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-0.5 rounded-md underline-offset-4 hover:underline">
      {children}
      <ChevronRight size={20} strokeWidth={2.5} className="text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** Compact card used in the right rail: small bold title, optional action, then content. */
export function RailCard({ id, title, sub, action, children, className }: { id: string; title: ReactNode; sub?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={cn("p-5", className)}>
      <section aria-labelledby={id}>
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div className="min-w-0">
            <h2 id={id} className="text-[17px] font-bold tracking-tight">
              {title}
            </h2>
            {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
          </div>
          {action}
        </div>
        {children}
      </section>
    </Card>
  );
}
