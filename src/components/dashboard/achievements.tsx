"use client";
import { Flame, FolderGit2, Footprints, Lock, MessageSquare, Zap, type LucideIcon } from "lucide-react";
import { allQuestions, courseProgress, courses, isFinished, totalXp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { CourseIcon } from "@/components/course-icon";
import { Card, cn } from "@/components/ui";
import { CardHead, bestStreak, fmtNum } from "./bits";

interface Milestone {
  key: string;
  title: string;
  desc: string;
  icon: LucideIcon;
  earned: boolean;
  progress?: string;
}

/** Badges derived purely from progress: milestones plus one per finished course. */
export function Achievements({ s }: { s: ProgressState }) {
  const xp = totalXp(s);
  const best = bestStreak(s.xpLog);
  const known = allQuestions.filter((q) => s.practice[q.id] === "know").length;
  const projectDone = courses.some((c) => c.proj && c.proj.a.every((_, i) => s.done[`${c.id}-a${i}`]));
  const ticked = Object.keys(s.done).length;

  const milestones: Milestone[] = [
    { key: "first", title: "First step", desc: "Tick your first item", icon: Footprints, earned: ticked > 0 },
    { key: "streak", title: "Week streak", desc: "Learn 7 days in a row", icon: Flame, earned: best >= 7, progress: `Best: ${Math.min(best, 7)} of 7 days` },
    { key: "xp", title: "1,000 XP", desc: "Earn 1,000 XP in total", icon: Zap, earned: xp >= 1000, progress: `${fmtNum(Math.min(xp, 1000))} of 1,000 XP` },
    { key: "project", title: "First project", desc: "Meet every criterion of a portfolio project", icon: FolderGit2, earned: projectDone },
    {
      key: "questions",
      title: "Interview ready",
      desc: `Know all ${allQuestions.length} interview questions`,
      icon: MessageSquare,
      earned: known >= allQuestions.length,
      progress: `${known} of ${allQuestions.length} known`,
    },
  ];
  const courseBadges = courses.map((c) => ({ c, earned: isFinished(c, s), pct: Math.round(courseProgress(c, s).pct * 100) }));
  const earned = milestones.filter((m) => m.earned).length + courseBadges.filter((b) => b.earned).length;
  const total = milestones.length + courseBadges.length;

  return (
    <Card className="p-6">
      <section aria-labelledby="achievements-title">
        <CardHead
          id="achievements-title"
          title="Achievements"
          sub={`${earned} of ${total} earned`}
          action={
            <div className="flex w-full items-center gap-3 sm:w-48" aria-hidden>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-ok" style={{ width: `${(earned / total) * 100}%` }} />
              </div>
              <span className="text-[13px] font-semibold tabular-nums">{Math.round((earned / total) * 100)}%</span>
            </div>
          }
        />

        <h3 className="mt-6 text-sm font-semibold text-muted">Milestones</h3>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {milestones.map((m) => (
            <li
              key={m.key}
              className={cn(
                "flex flex-col items-center rounded-2xl border p-4 text-center",
                m.earned ? "border-line bg-surface" : "border-dashed border-line bg-surface-2/50",
                m.key === "questions" && "col-span-2 sm:col-span-1",
              )}
            >
              <span
                className={cn(
                  "relative grid size-14 place-items-center rounded-full",
                  m.earned ? "bg-brand text-brand-ink shadow-[inset_0_-3px_0_rgba(0,0,0,.12)]" : "bg-surface-2 text-muted",
                )}
                aria-hidden
              >
                <m.icon size={24} />
                {!m.earned && (
                  <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full border border-line bg-surface">
                    <Lock size={12} />
                  </span>
                )}
              </span>
              <span className={cn("mt-3 text-sm font-semibold", !m.earned && "text-muted")}>{m.title}</span>
              <span className="mt-0.5 text-xs text-muted">{m.desc}</span>
              {!m.earned && m.progress && <span className="mt-1.5 text-xs font-medium tabular-nums">{m.progress}</span>}
              <span className="sr-only">{m.earned ? "Earned" : "Not earned yet"}</span>
            </li>
          ))}
        </ul>

        <h3 className="mt-8 text-sm font-semibold text-muted">Course badges</h3>
        <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {courseBadges.map(({ c, earned: on, pct }) => (
            <li key={c.id} className="flex flex-col items-center text-center" title={c.t}>
              <span className="relative">
                <CourseIcon course={c} size={48} className={cn("rounded-full", !on && "opacity-35 grayscale")} />
                {!on && (
                  <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full border border-line bg-surface text-muted" aria-hidden>
                    <Lock size={10} />
                  </span>
                )}
              </span>
              <span className={cn("mt-2 text-xs font-semibold leading-tight", !on && "text-muted")}>{c.s}</span>
              <span className="mt-0.5 text-[11px] tabular-nums text-muted">{on ? "Completed" : `${pct}%`}</span>
              <span className="sr-only">{on ? "Badge earned" : "Badge not earned yet"}</span>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
}
