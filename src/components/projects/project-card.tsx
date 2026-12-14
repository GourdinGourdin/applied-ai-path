"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { ChevronDown, CircleCheck, CircleDashed, CirclePause, CirclePlay, Clock, ListChecks, Zap } from "lucide-react";
import { courseNumber } from "@/data/courses";
import { useProgress } from "@/lib/progress";
import { inTrack } from "@/lib/curriculum";
import { CheckItem } from "@/components/check-item";
import { CourseIcon } from "@/components/course-icon";
import { Pill, ProgressBar, cn } from "@/components/ui";
import { entryProgress, type ProjectEntry, type ProjectStatus } from "./data";

const nn = (n: number) => String(n).padStart(2, "0");

const statusMeta: Record<ProjectStatus, { label: string; icon: typeof CircleCheck; tone: "outline" | "accent" | "ok" }> = {
  "not-started": { label: "Not started", icon: CircleDashed, tone: "outline" },
  "in-progress": { label: "In progress", icon: CirclePlay, tone: "accent" },
  complete: { label: "Complete", icon: CircleCheck, tone: "ok" },
};

/** Project card: eyebrow, title, brief, stack, meta, then a footer with progress, status and the acceptance checklist toggle. */
export function ProjectCard({ entry, index }: { entry: ProjectEntry; index: number }) {
  const s = useProgress();
  const [open, setOpen] = useState(false);
  const uid = useId();
  const panelId = `${uid}-criteria`;
  const titleId = `${uid}-title`;
  const p = entryProgress(entry, s);
  const st = statusMeta[p.status];
  const StatusIcon = st.icon;
  const lead = entry.parts[entry.parts.length - 1];
  const postponed = s.prefs.fast && entry.parts.some((c) => c.id === "p8");
  const showBrief = entry.portfolio;
  const courseLabel = entry.parts.length > 1 ? `Courses ${entry.parts.map((c) => nn(courseNumber(c))).join(" + ")}` : `Course ${nn(courseNumber(lead))}`;

  return (
    <article aria-labelledby={titleId} className="flex flex-col rounded-lg border border-line bg-surface shadow-card transition-[border-color,box-shadow] hover:border-line-strong">
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="eyebrow">
            {entry.portfolio ? `Project ${nn(index + 1)}` : "Learning project"} · {courseLabel}
          </div>
          <CourseIcon course={lead} size={36} className="-mt-1" />
        </div>
        <h3 id={titleId} className="-mt-1 text-lg leading-snug font-bold tracking-tight">
          {entry.name}
        </h3>
        {postponed && (
          <Pill tone="outline" className="mt-2 self-start">
            <CirclePause size={13} aria-hidden /> Postponed on fast track
          </Pill>
        )}
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{entry.blurb}</p>

        {entry.stack.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
            {entry.stack.map((t) => (
              <li key={t} className="rounded-md bg-surface-2 px-2 py-0.5 text-[13px] font-semibold text-fg">
                {t}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock size={15} aria-hidden /> {p.hours} h build
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ListChecks size={15} aria-hidden /> {p.total} criteria
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap size={15} aria-hidden /> {p.xpTotal.toLocaleString("en-US")} XP
          </span>
          {entry.parts.map((c) => (
            <Link key={c.id} href={`/courses/${c.slug}`} className="font-semibold text-link underline-offset-4 hover:underline">
              {c.s}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-5 py-3 sm:px-6">
        {/* The bar has no accessible name, so it is hidden and the count is spelled out instead. */}
        <div className="flex min-w-36 flex-1 items-center gap-3">
          <div aria-hidden className="flex-1">
            <ProgressBar value={p.pct} color={p.status === "complete" ? "var(--ok)" : undefined} height={6} />
          </div>
          <span className="text-[13px] font-semibold tabular-nums">
            <span aria-hidden>
              {p.ticked}/{p.total}
            </span>
            <span className="sr-only">
              {p.ticked} of {p.total} criteria met
            </span>
          </span>
        </div>
        <Pill tone={st.tone}>
          <StatusIcon size={13} aria-hidden />
          {st.label}
        </Pill>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line-strong px-3 text-sm font-semibold hover:bg-surface-2"
        >
          {open ? "Hide checklist" : "Show checklist"}
          <span className="sr-only"> for {entry.name}</span>
          <ChevronDown size={16} aria-hidden className={cn("shrink-0 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      <div id={panelId} hidden={!open} className="rounded-b-lg border-t border-line bg-surface-2 px-5 pb-2 sm:px-6">
        {entry.parts.map((c) => (
          <div key={c.id} className="pt-4">
            {showBrief && (
              <>
                <div className="eyebrow">Course {nn(courseNumber(c))} brief</div>
                <h4 className="mt-1 text-[15px] font-bold">{c.proj!.t}</h4>
                <p className="mt-1 text-sm text-muted">{c.proj!.d}</p>
              </>
            )}
            <ul className="mt-1 divide-y divide-line" aria-label={`Acceptance criteria: ${c.proj!.t}`}>
              {c.proj!.a.map((a, i) =>
                inTrack(c, "project", i, s.prefs.track) ? (
                  <li key={i}>
                    <CheckItem id={`${c.id}-a${i}`} label={a} />
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}
