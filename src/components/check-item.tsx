"use client";
import { Check, ExternalLink } from "lucide-react";
import { useId, type ReactNode } from "react";
import { xpForId } from "@/lib/curriculum";
import { progressActions, useProgress } from "@/lib/progress";
import { cn } from "./ui";

/**
 * A tickable syllabus row wired to the progress store.
 * The tick box is a native checkbox (40px hit area around a 24px circle) named by the visible label.
 * Pass href to make the label an external link (resources); the tick box stays separate.
 * dim marks rows that don't count toward hours or progress (optional, or not meant for this background).
 * Topics, resources, exercises and self-test lines of a course with lessons are completed by the course
 * player's quizzes, so they show a read-only status instead of a tick box. Project criteria stay tickable.
 */
const autoCompleted = (id: string) => /^p\d+-[trxe]\d+$/.test(id);

export function CheckItem({ id, label, href, meta, note, dim, className }: { id: string; label: string; href?: string; meta?: ReactNode; note?: ReactNode; dim?: boolean; className?: string }) {
  const s = useProgress();
  const on = Boolean(s.done[id]);
  const xp = xpForId(id);
  const uid = useId();
  const boxId = `${uid}box`;
  const labelId = `${uid}label`;
  const auto = autoCompleted(id);
  return (
    <div className={cn("flex items-start gap-3 py-3", className)}>
      {auto ? (
        <span
          className="relative -mx-2 -mt-1.5 -mb-2 grid size-10 shrink-0 place-items-center"
          title={on ? "Completed" : "Completes automatically when you pass the quiz in the course player"}
        >
          <span aria-hidden className={cn("grid size-6 place-items-center rounded-full border-2", on ? "border-ok bg-ok text-surface" : "border-dashed border-line-strong bg-surface")}>
            {on && <Check size={15} strokeWidth={3} />}
          </span>
          <span className="sr-only">{on ? "Completed: " : "Not completed yet: "}</span>
        </span>
      ) : (
      <span className="relative -mx-2 -mt-1.5 -mb-2 grid size-10 shrink-0 place-items-center">
        <input
          id={boxId}
          type="checkbox"
          checked={on}
          onChange={(e) => progressActions.toggle(id, e.target.checked)}
          aria-labelledby={labelId}
          className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0"
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none grid size-6 place-items-center rounded-full border-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus)",
            on ? "border-ok bg-ok text-surface" : "border-line-strong bg-surface peer-hover:border-fg",
          )}
        >
          {on && <Check size={15} strokeWidth={3} />}
        </span>
      </span>
      )}
      <div className="min-w-0 flex-1 wrap-break-word">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn("inline-flex items-start gap-1 underline-offset-4 hover:text-link hover:underline", dim ? "font-medium text-muted" : cn("font-semibold", on ? "text-muted" : "text-fg"))}
          >
            <span id={labelId}>{label}</span>
            <ExternalLink size={14} className="mt-1 shrink-0 opacity-60" aria-hidden />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          auto ? (
            <span id={labelId} className={cn(on ? "text-muted" : dim && "text-muted")}>
              {label}
            </span>
          ) : (
            <label id={labelId} htmlFor={boxId} className={cn("cursor-pointer", on ? "text-muted line-through decoration-1" : dim && "text-muted")}>
              {label}
            </label>
          )
        )}
        {meta && <div className="mt-0.5 text-[13px] text-muted">{meta}</div>}
        {note && <div className="mt-1 text-sm">{note}</div>}
      </div>
      <span className={cn("mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-xs font-bold tabular-nums", on ? "bg-ok-soft text-ok" : "bg-surface-2 text-muted")}>+{xp} XP</span>
    </div>
  );
}
