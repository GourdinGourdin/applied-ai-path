"use client";
import { Check, ChevronDown, ChevronsDownUp, ChevronsUpDown, Clock, Info } from "lucide-react";
import type { Background, Course } from "@/data/types";
import { CheckItem } from "@/components/check-item";
import { Button, cn } from "@/components/ui";
import { chapters, fmtH } from "@/lib/curriculum";
import { audienceTag, bgLabel, tint } from "./helpers";

type Chapter = ReturnType<typeof chapters>[number];
type ChapterItem = Chapter["items"][number];
export type ChapterStat = Chapter & { done: number; total: number; extra: number; complete: boolean };

/** Per-chapter progress: required items are the ones counted for the learner's background. */
export function chapterStats(course: Course, bg: Background, done: Record<string, number>): ChapterStat[] {
  return chapters(course, bg).map((ch) => {
    const req = ch.items.filter((i) => i.counted && !i.optional);
    const d = req.filter((i) => done[i.id]).length;
    return { ...ch, done: d, total: req.length, extra: ch.items.length - req.length, complete: d === req.length };
  });
}

export const chapterDomId = (key: string) => `chapter-${key}`;
export const chapterButtonId = (key: string) => `chapter-${key}-button`;

function ItemRow({ course, item, bg }: { course: Course; item: ChapterItem; bg: Background }) {
  if (item.kind !== "resource") return <CheckItem id={item.id} label={item.label} />;
  const m = /-r(\d+)$/.exec(item.id);
  const r = m ? course.res[Number(m[1])] : undefined;
  if (!r) return <CheckItem id={item.id} label={item.label} />;
  const tag = audienceTag(r);
  const why = item.counted
    ? null
    : r.c
      ? `Not needed for your background (${bgLabel[bg].toLowerCase()}), so it is not counted in your hours or progress.`
      : "Optional, for extra depth. Not counted in your hours or progress.";
  return (
    <CheckItem
      id={item.id}
      label={r.t}
      href={r.u}
      dim={!item.counted}
      meta={
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span>{r.s}</span>
          <span aria-hidden>·</span>
          <span>{r.k}</span>
          <span aria-hidden>·</span>
          <span>{r.c ? "Core" : "Optional"}</span>
          <span aria-hidden>·</span>
          <span>{fmtH(r.h)} h</span>
          {tag && <span className="ml-1 rounded-full border border-line px-2 py-px text-xs font-medium text-fg">{tag}</span>}
        </span>
      }
      note={
        r.n || why ? (
          <>
            {r.n && <span className="block">{r.n}</span>}
            {why && (
              <span className="mt-1 flex items-start gap-1.5 text-[13px] text-muted">
                <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
                {why}
              </span>
            )}
          </>
        ) : undefined
      }
    />
  );
}

function ChapterCard({ course, bg, ch, n, open, onToggle }: { course: Course; bg: Background; ch: ChapterStat; n: number; open: boolean; onToggle: () => void }) {
  const panelId = `${chapterDomId(ch.key)}-panel`;
  const pct = ch.total ? ch.done / ch.total : 0;
  return (
    <li id={chapterDomId(ch.key)} className="overflow-hidden rounded-2xl border border-line bg-surface">
      <h3>
        <button
          id={chapterButtonId(ch.key)}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-11 w-full items-start gap-3 p-4 text-left transition-colors hover:bg-surface-2/60 focus-visible:-outline-offset-2 sm:gap-4 sm:p-5"
        >
          <span
            className={cn("grid size-10 shrink-0 place-items-center rounded-full text-[15px] font-bold tabular-nums", ch.complete && ch.total ? "bg-ok text-white" : "text-fg")}
            style={ch.complete && ch.total ? undefined : { background: tint(course, 22) }}
          >
            {ch.complete && ch.total ? (
              <>
                <Check size={18} strokeWidth={3} aria-hidden />
                <span className="sr-only">Complete:</span>
              </>
            ) : (
              n
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] leading-snug font-bold tracking-tight">{ch.title}</span>
            <span className="mt-1 block text-sm text-muted">{ch.description}</span>
            <span className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
              {ch.hours != null && ch.hours > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Clock size={14} aria-hidden /> {fmtH(ch.hours)} h
                </span>
              )}
              <span className="font-semibold text-fg tabular-nums">
                {ch.total ? `${ch.done}/${ch.total} done` : "Nothing required"}
                {ch.extra > 0 && <span className="font-normal text-muted"> · +{ch.extra} optional</span>}
              </span>
              {ch.total > 0 && (
                <span className="block h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-surface-2 sm:w-40" aria-hidden>
                  <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${pct * 100}%`, background: ch.complete ? "var(--ok)" : course.color }} />
                </span>
              )}
            </span>
          </span>
          <ChevronDown size={20} className={cn("mt-2.5 shrink-0 text-muted transition-transform duration-200", open && "rotate-180")} aria-hidden />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={chapterButtonId(ch.key)}
        inert={!open}
        className={cn("grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="divide-y divide-line border-t border-line px-4 sm:px-5 sm:pl-[4.75rem]">
            {ch.items.map((item) => (
              <ItemRow key={item.id} course={course} item={item} bg={bg} />
            ))}
          </div>
        </div>
      </div>
    </li>
  );
}

/** Numbered, collapsible chapters with tickable rows. Open state is owned by the parent. */
export function Syllabus({
  course,
  bg,
  stats,
  isOpen,
  onToggle,
  onSetAll,
}: {
  course: Course;
  bg: Background;
  stats: ChapterStat[];
  isOpen: (key: string) => boolean;
  onToggle: (key: string) => void;
  onSetAll: (open: boolean) => void;
}) {
  const allOpen = stats.every((c) => isOpen(c.key));
  const items = stats.reduce((a, c) => a + c.total, 0);
  return (
    <section id="syllabus" aria-labelledby="syllabus-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id="syllabus-title" className="text-xl font-bold tracking-tight">
            Syllabus
          </h2>
          <p className="mt-1 text-sm text-muted">
            {stats.length} chapters · {items} items to tick. Progress saves in this browser.
          </p>
        </div>
        <Button variant="secondary" onClick={() => onSetAll(!allOpen)} aria-label={allOpen ? "Collapse all chapters" : "Expand all chapters"}>
          {allOpen ? <ChevronsDownUp size={16} aria-hidden /> : <ChevronsUpDown size={16} aria-hidden />}
          {allOpen ? "Collapse all" : "Expand all"}
        </Button>
      </div>
      <ol className="space-y-3">
        {stats.map((ch, i) => (
          <ChapterCard key={ch.key} course={course} bg={bg} ch={ch} n={i + 1} open={isOpen(ch.key)} onToggle={() => onToggle(ch.key)} />
        ))}
      </ol>
    </section>
  );
}
