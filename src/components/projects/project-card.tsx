"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { ArrowRight, ChevronDown, CircleCheck, CircleDashed, CirclePause, CirclePlay, Clock, ListChecks, Zap } from "lucide-react";
import { courseNumber } from "@/data/courses";
import { useProgress } from "@/lib/progress";
import { CheckItem } from "@/components/check-item";
import { CourseIcon, iconMap } from "@/components/course-icon";
import { Pill, ProgressBar, cn } from "@/components/ui";
import { entryProgress, type ProjectEntry, type ProjectStatus } from "./data";

const statusMeta: Record<ProjectStatus, { label: string; icon: typeof CircleCheck; cls: string }> = {
  "not-started": { label: "Not started", icon: CircleDashed, cls: "text-muted" },
  "in-progress": { label: "In progress", icon: CirclePlay, cls: "text-fg" },
  complete: { label: "Complete", icon: CircleCheck, cls: "text-ok" },
};

/** Gallery card for one project: brief, stack, linked course(s), progress and an expandable acceptance checklist. */
export function ProjectCard({ entry, index }: { entry: ProjectEntry; index: number }) {
  const s = useProgress();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const p = entryProgress(entry, s);
  const st = statusMeta[p.status];
  const StatusIcon = st.icon;
  const lead = entry.parts[entry.parts.length - 1];
  const colors = entry.parts.map((c) => c.color);
  const cover =
    colors.length > 1
      ? `linear-gradient(120deg, ${colors.join(", ")})`
      : `linear-gradient(120deg, ${colors[0]}, color-mix(in srgb, ${colors[0]} 55%, #000))`;
  const postponed = s.prefs.fast && entry.parts.some((c) => c.id === "p8");
  const showBrief = entry.portfolio;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-shadow hover:shadow-[0_10px_34px_-18px_rgba(0,0,0,.35)]">
      <div className="relative h-24 overflow-hidden" style={{ background: cover }} aria-hidden>
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.22) 1px, transparent 1px)", backgroundSize: "14px 14px" }} />
        <div className="absolute -bottom-5 left-5 flex gap-2 text-white/90">
          {entry.parts.map((c) => {
            const Icon = iconMap[c.icon];
            return <Icon key={c.id} size={64} strokeWidth={1.6} />;
          })}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-muted">{entry.portfolio ? `Portfolio project ${index + 1}` : "Learning project"}</span>
          <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-semibold", st.cls)}>
            <StatusIcon size={15} aria-hidden />
            {st.label}
          </span>
        </div>
        <h3 className="mt-1.5 text-xl leading-snug font-bold tracking-tight">{entry.name}</h3>
        {postponed && (
          <Pill tone="outline" className="mt-2 self-start">
            <CirclePause size={13} aria-hidden /> Postponed on fast track
          </Pill>
        )}
        <p className="mt-2 text-[15px] text-muted">{entry.blurb}</p>

        {entry.stack.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
            {entry.stack.map((t) => (
              <li key={t}>
                <Pill tone="neutral">{t}</Pill>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex flex-col">
          {entry.parts.map((c) => (
            <Link key={c.id} href={`/courses/${c.slug}`} className="group inline-flex min-h-11 items-center gap-2.5 self-start rounded-lg py-1 pr-2 text-sm font-semibold">
              <CourseIcon course={c} size={28} />
              <span className="underline-offset-4 group-hover:underline">
                Course {courseNumber(c)}: {c.s}
              </span>
              <ArrowRight size={15} aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
            <span className="inline-flex items-center gap-1">
              <Clock size={14} aria-hidden /> {p.hours} h build
            </span>
            <span className="inline-flex items-center gap-1">
              <ListChecks size={14} aria-hidden /> {p.total} criteria
            </span>
            <span className="inline-flex items-center gap-1">
              <Zap size={14} aria-hidden /> {p.xpTotal.toLocaleString("en-US")} XP
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <ProgressBar value={p.pct} color={p.status === "complete" ? "var(--ok)" : lead.color} className="flex-1" />
            <span className="text-[13px] font-semibold tabular-nums">
              {p.ticked}/{p.total}
            </span>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="-mx-2 mt-3 flex min-h-11 w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-xl px-2 text-left text-sm font-semibold hover:bg-surface-2"
          >
            {open ? "Hide acceptance criteria" : "Show acceptance criteria"}
            <ChevronDown size={18} aria-hidden className={cn("shrink-0 transition-transform", open && "rotate-180")} />
          </button>
        </div>
      </div>

      <div id={panelId} hidden={!open} className="border-t border-line bg-surface-2/40 px-5 pb-3 sm:px-6">
        {entry.parts.map((c) => (
          <div key={c.id} className="pt-4">
            {showBrief && (
              <>
                <h4 className="text-sm font-bold">
                  {entry.parts.length > 1 && <span className="text-muted">Course {courseNumber(c)}: </span>}
                  {c.proj!.t}
                </h4>
                <p className="mt-1 text-sm text-muted">{c.proj!.d}</p>
              </>
            )}
            <ul className="mt-1 divide-y divide-line" aria-label={`Acceptance criteria: ${c.proj!.t}`}>
              {c.proj!.a.map((a, i) => (
                <li key={i}>
                  <CheckItem id={`${c.id}-a${i}`} label={a} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}
