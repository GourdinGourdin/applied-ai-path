"use client";
// Small building blocks shared by the interview practice page (client side only).
import type { ReactNode } from "react";
import { questionBank } from "@/data/raw";
import { allQuestions } from "@/lib/curriculum";
import { progressActions } from "@/lib/progress";
import { cn } from "@/components/ui";

export type Rating = "know" | "review";
export type Status = Rating | "new";
export type PracticeQuestion = (typeof allQuestions)[number];

export const ALL = "All";
export const categories = questionBank.map((g) => ({ name: g.category, count: g.questions.length }));
export const questionById = new Map(allQuestions.map((q) => [q.id, q]));

export const statusOf = (practice: Record<string, Rating>, id: string): Status => practice[id] ?? "new";

/** Save a self-rating. Knowing a question ticks it (+XP); marking it for review unticks it. */
export function rateQuestion(id: string, r: Rating) {
  progressActions.ratePractice(id, r);
  progressActions.toggle(id, r === "know");
}

const statusMeta: Record<Status, { label: string; cls: string }> = {
  know: { label: "Mastered", cls: "bg-green-500/15 text-green-700 dark:text-green-400" },
  review: { label: "To review", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
  new: { label: "Not seen", cls: "bg-surface-2 text-muted" },
};

export function StatusPill({ status, className }: { status: Status; className?: string }) {
  const m = statusMeta[status];
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap", m.cls, className)}>{m.label}</span>;
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd className={cn("inline-grid h-6 min-w-6 place-items-center rounded-md border border-line bg-surface px-1.5 font-mono text-xs font-semibold text-fg shadow-[inset_0_-1px_0_var(--line)]", className)}>
      {children}
    </kbd>
  );
}

/** Scroll an element into view, respecting reduced motion. */
export function scrollToEl(el: HTMLElement | null) {
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
}
