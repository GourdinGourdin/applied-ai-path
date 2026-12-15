"use client";
import { Award, Check, Flame, FolderGit2, Footprints, Lock, MessageSquare, Zap, type LucideIcon } from "lucide-react";
import type { Course, Track } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { allQuestions, courseProgress, courses, inTrack, isDone, isFinished, totalXp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { CourseIcon } from "@/components/course-icon";
import { SectionTitle, cn } from "@/components/ui";
import { bestStreak, fmtNum, pad2 } from "./bits";

interface Badge {
  key: string;
  eyebrow: string;
  title: string;
  earned: boolean;
  /** shown while locked */
  progress: string;
  icon?: LucideIcon;
  course?: Course;
}

/** Every acceptance criterion of a course project ticked, as the project stands in this track (the sprint keeps a subset). */
function projectComplete(c: Course, s: ProgressState, track: Track) {
  const ids = (c.proj?.a ?? []).flatMap((_, i) => (inTrack(c, "project", i, track) ? [`${c.id}-a${i}`] : []));
  return ids.length > 0 && ids.every((id) => isDone(s, id));
}

/** Milestones and course certificates derived purely from progress, shown as small chips. */
export function Achievements({ s }: { s: ProgressState }) {
  const xp = totalXp(s);
  const best = bestStreak(s.xpLog);
  const known = allQuestions.filter((q) => s.practice[q.id] === "know").length;
  const projectDone = courses.some((c) => projectComplete(c, s, s.prefs.track) || projectComplete(c, s, "full"));
  const ticked = Object.keys(s.done).length;

  const milestones: Badge[] = [
    { key: "first", eyebrow: "Milestone", title: "First step", icon: Footprints, earned: ticked > 0, progress: "Pass your first quiz" },
    { key: "streak", eyebrow: "Milestone", title: "Week streak", icon: Flame, earned: best >= 7, progress: `Best: ${Math.min(best, 7)} of 7 days` },
    { key: "xp", eyebrow: "Milestone", title: "1,000 XP", icon: Zap, earned: xp >= 1000, progress: `${fmtNum(Math.min(xp, 1000))} of 1,000 XP` },
    { key: "project", eyebrow: "Milestone", title: "First project", icon: FolderGit2, earned: projectDone, progress: "Meet every project criterion" },
    { key: "questions", eyebrow: "Milestone", title: "Interview ready", icon: MessageSquare, earned: known >= allQuestions.length, progress: `${known} of ${allQuestions.length} questions known` },
  ];
  const certs: Badge[] = courses.map((c) => ({
    key: c.id,
    eyebrow: `Course ${pad2(courseNumber(c))}`,
    title: c.s,
    course: c,
    earned: isFinished(c, s),
    progress: `${Math.round(courseProgress(c, s).pct * 100)}% complete`,
  }));
  const all = [...milestones, ...certs];
  const earned = all.filter((b) => b.earned).length;

  return (
    <section aria-labelledby="achievements-title">
      <SectionTitle
        icon={<Award size={22} className="text-muted" aria-hidden />}
        title={<span id="achievements-title">Certificates</span>}
        subtitle={`${earned} of ${all.length} earned. Finish a course's self-test to unlock its certificate.`}
      />
      <h3 className="eyebrow mb-2">Course certificates</h3>
      <BadgeGrid badges={certs} />
      <h3 className="eyebrow mb-2 mt-5">Milestones</h3>
      <BadgeGrid badges={milestones} />
    </section>
  );
}

function BadgeGrid({ badges }: { badges: Badge[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {badges.map((b) => (
        <li key={b.key} className={cn("flex flex-col rounded-lg border p-3", b.earned ? "border-line bg-surface shadow-card" : "border-line bg-surface-2/60")}>
          <div className="flex items-start justify-between gap-2">
            {b.earned ? (
              b.course ? (
                <CourseIcon course={b.course} size={32} />
              ) : (
                b.icon && (
                  <span className="grid size-8 place-items-center rounded-md bg-ok-soft text-ok" aria-hidden>
                    <b.icon size={17} />
                  </span>
                )
              )
            ) : (
              <span className="grid size-8 place-items-center rounded-md bg-surface-3 text-muted" aria-hidden>
                <Lock size={15} />
              </span>
            )}
            {b.earned && (
              <span className="inline-flex items-center gap-1 rounded-md bg-ok-soft px-1.5 py-0.5 text-xs font-bold text-ok">
                <Check size={12} strokeWidth={3} aria-hidden /> Earned
              </span>
            )}
          </div>
          <span className="eyebrow mt-3 !text-[11px]">{b.eyebrow}</span>
          <span className={cn("mt-0.5 line-clamp-2 text-sm font-bold leading-snug", !b.earned && "text-muted")}>{b.title}</span>
          {!b.earned && <span className="mt-1 text-xs tabular-nums text-muted">{b.progress}</span>}
          {!b.earned && <span className="sr-only">Locked</span>}
        </li>
      ))}
    </ul>
  );
}
