"use client";
import { Check, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { xpForId } from "@/lib/curriculum";
import { progressActions, useProgress } from "@/lib/progress";
import { cn } from "./ui";

/**
 * A tickable syllabus row wired to the progress store.
 * Pass href to make the label an external link (resources); the tick box stays separate.
 */
export function CheckItem({ id, label, href, meta, note, dim, className }: { id: string; label: string; href?: string; meta?: ReactNode; note?: ReactNode; dim?: boolean; className?: string }) {
  const s = useProgress();
  const on = Boolean(s.done[id]);
  const xp = xpForId(id);
  return (
    <div className={cn("flex items-start gap-3 py-3", dim && "opacity-50", className)}>
      <button
        type="button"
        role="checkbox"
        aria-checked={on}
        aria-label={`${on ? "Untick" : "Tick"}: ${label}`}
        onClick={() => progressActions.toggle(id)}
        className={cn(
          "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 transition-colors",
          on ? "border-ok bg-ok text-white" : "border-line bg-surface hover:border-fg",
        )}
      >
        {on && <Check size={15} strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className={cn("inline-flex items-start gap-1 font-semibold hover:underline", on && "text-muted")}>
            {label}
            <ExternalLink size={14} className="mt-1 shrink-0 opacity-60" />
          </a>
        ) : (
          <button type="button" onClick={() => progressActions.toggle(id)} className={cn("text-left", on && "text-muted line-through decoration-1")}>
            {label}
          </button>
        )}
        {meta && <div className="mt-0.5 text-[13px] text-muted">{meta}</div>}
        {note && <div className="mt-1 text-sm">{note}</div>}
      </div>
      <span className={cn("mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums", on ? "bg-ok/15 text-ok" : "bg-surface-2 text-muted")}>+{xp} XP</span>
    </div>
  );
}
