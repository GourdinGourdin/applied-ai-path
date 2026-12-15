"use client";
import { Check, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { xpForId } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { cn } from "./ui";

/**
 * A read-only syllabus row: the site completes items, nobody ticks them. Topics and resources complete with the
 * chapter quiz, exercises with their practice check, self-test lines with the exam, project criteria with the repo check.
 * Pass href to make the label an external link (resources).
 * dim marks rows that don't count toward hours or progress (optional, or not meant for this background).
 */
const howItCompletes = (id: string) =>
  /-a\d+$/.test(id) ? "Completes when the site verifies it in your GitHub repository" : "Completes when you pass the quiz in the course player";

export function CheckItem({ id, label, href, meta, note, dim, className }: { id: string; label: string; href?: string; meta?: ReactNode; note?: ReactNode; dim?: boolean; className?: string }) {
  const s = useProgress();
  const on = Boolean(s.done[id]);
  const xp = xpForId(id);
  return (
    <div className={cn("flex items-start gap-3 py-3", className)}>
      <span className="relative -mx-2 -mt-1.5 -mb-2 grid size-10 shrink-0 place-items-center" title={on ? "Completed" : howItCompletes(id)}>
        <span aria-hidden className={cn("grid size-6 place-items-center rounded-full border-2", on ? "border-ok bg-ok text-surface" : "border-dashed border-line-strong bg-surface")}>
          {on && <Check size={15} strokeWidth={3} />}
        </span>
        <span className="sr-only">{on ? "Completed: " : "Not completed yet: "}</span>
      </span>
      <div className="min-w-0 flex-1 wrap-break-word">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn("inline-flex items-start gap-1 underline-offset-4 hover:text-link hover:underline", dim ? "font-medium text-muted" : cn("font-semibold", on ? "text-muted" : "text-fg"))}
          >
            <span>{label}</span>
            <ExternalLink size={14} className="mt-1 shrink-0 opacity-60" aria-hidden />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <span className={cn((on || dim) && "text-muted")}>{label}</span>
        )}
        {meta && <div className="mt-0.5 text-[13px] text-muted">{meta}</div>}
        {note && <div className="mt-1 text-sm">{note}</div>}
      </div>
      <span className={cn("mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-xs font-bold tabular-nums", on ? "bg-ok-soft text-ok" : "bg-surface-2 text-muted")}>+{xp} XP</span>
    </div>
  );
}
