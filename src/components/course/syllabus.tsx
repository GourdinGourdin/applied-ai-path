"use client";
import type { ReactNode } from "react";
import { Check, ChevronDown, ChevronsDownUp, ChevronsUpDown, Info, ListChecks } from "lucide-react";
import type { Background, Course, Track } from "@/data/types";
import { CheckItem } from "@/components/check-item";
import { RepoCheck } from "@/components/projects/repo-check";
import { ProgressBar, cn } from "@/components/ui";
import { chapters, fmtH } from "@/lib/curriculum";
import { audienceTag, bgName } from "./helpers";

type Chapter = ReturnType<typeof chapters>[number];
type ChapterItem = Chapter["items"][number];
export type ChapterStat = Chapter & { done: number; total: number; extra: number; complete: boolean };

/** Per-chapter progress: required items are the ones counted for the learner's background. */
export function chapterStats(course: Course, bg: Background, done: Record<string, number>, track: Track = "full"): ChapterStat[] {
  return chapters(course, bg, track).map((ch) => {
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
  // The sprint counts every pick, core or not, so the reason a row is not counted comes from the item, not r.c.
  const forBg = !r.w || r.w.includes(bg[0]);
  const why = item.counted
    ? null
    : !forBg
      ? `Not needed for your background (${bgName(bg)}), so it is not counted in your hours or progress.`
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
          <span>{item.optional ? "Optional" : "Core"}</span>
          <span aria-hidden>·</span>
          <span>{fmtH(r.h)} h</span>
          {tag && <span className="ml-1 rounded-md border border-line-strong px-1.5 py-px text-xs font-semibold text-fg">{tag}</span>}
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
  const titleId = `${chapterDomId(ch.key)}-title`;
  const pct = ch.total ? ch.done / ch.total : 0;
  const done = ch.complete && ch.total > 0;
  const count = ch.items.length;
  return (
    <li id={chapterDomId(ch.key)} className="rounded-lg border border-line bg-surface shadow-card">
      <div className="flex gap-3 p-4 sm:gap-5 sm:p-5">
        <div className="w-10 shrink-0 sm:w-12" aria-hidden>
          <span className={cn("block text-[32px] leading-none font-bold tracking-tight tabular-nums sm:text-[40px]", done ? "text-ok" : "text-fg")}>{String(n).padStart(2, "0")}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="eyebrow">Chapter {n}</span>
            {done && (
              <span className="inline-flex items-center gap-1 rounded-md bg-ok-soft px-1.5 py-px text-xs font-bold text-ok">
                <Check size={13} strokeWidth={3} aria-hidden /> Complete
              </span>
            )}
          </div>
          <h3 id={titleId} className="mt-1 text-lg leading-snug font-bold tracking-tight">
            {ch.title}
          </h3>
          <p className="mt-1 text-[15px] leading-relaxed text-muted">{ch.description}</p>
          <p className="mt-3 text-sm text-muted">
            {count} {count === 1 ? "item" : "items"}
            {ch.hours != null && ch.hours > 0 && <> · {fmtH(ch.hours)} h</>}
            {ch.extra > 0 && <> · {ch.extra} optional</>}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
            <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
              {ch.total > 0 ? (
                <>
                  <span className="flex-1" aria-hidden>
                    <ProgressBar value={pct} height={6} color={done ? "var(--ok)" : undefined} />
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">
                    {ch.done}/{ch.total}
                    <span className="sr-only"> done</span>
                  </span>
                </>
              ) : (
                <span className="text-sm text-muted">Nothing required</span>
              )}
            </div>
            <button
              id={chapterButtonId(ch.key)}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              aria-describedby={titleId}
              onClick={onToggle}
              className="-mr-2 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md px-2 text-[15px] font-semibold text-link hover:bg-surface-2"
            >
              {open ? "Hide details" : "Show details"}
              <ChevronDown size={17} className={cn("transition-transform duration-200", open && "rotate-180")} aria-hidden />
            </button>
          </div>
        </div>
      </div>
      <div
        id={panelId}
        role="region"
        aria-labelledby={titleId}
        inert={!open}
        className={cn("grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="divide-y divide-line border-t border-line px-4 sm:pr-5 sm:pl-[5.5rem]">
            {ch.key === "project" ? <RepoCheck course={course} /> : ch.items.map((item) => <ItemRow key={item.id} course={course} item={item} bg={bg} />)}
          </div>
        </div>
      </div>
    </li>
  );
}

/** Numbered chapter cards with collapsible rows. Open state is owned by the parent. */
export function Syllabus({
  course,
  bg,
  stats,
  isOpen,
  onToggle,
  onSetAll,
  footer,
}: {
  course: Course;
  bg: Background;
  stats: ChapterStat[];
  isOpen: (key: string) => boolean;
  onToggle: (key: string) => void;
  onSetAll: (open: boolean) => void;
  footer?: ReactNode;
}) {
  const allOpen = stats.every((c) => isOpen(c.key));
  const items = stats.reduce((a, c) => a + c.total, 0);
  const done = stats.reduce((a, c) => a + c.done, 0);
  return (
    <section id="syllabus" aria-labelledby="syllabus-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id="syllabus-title" className="flex items-center gap-2 text-[22px] font-bold tracking-tight">
            <ListChecks size={20} aria-hidden /> Everything this course covers
          </h2>
          <p className="mt-1 text-[15px] text-muted">
            {done} of {items} required items done.{" "}
            They complete as you pass the quizzes, and when the site verifies your project on GitHub.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSetAll(!allOpen)}
          className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold text-fg hover:bg-surface-2"
        >
          {allOpen ? <ChevronsDownUp size={16} aria-hidden /> : <ChevronsUpDown size={16} aria-hidden />}
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <ol className="space-y-3">
        {stats.map((ch, i) => (
          <ChapterCard key={ch.key} course={course} bg={bg} ch={ch} n={i + 1} open={isOpen(ch.key)} onToggle={() => onToggle(ch.key)} />
        ))}
      </ol>
      {footer}
    </section>
  );
}
