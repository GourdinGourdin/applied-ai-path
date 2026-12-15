"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, FileText, GraduationCap, Hammer, ListChecks, PlayCircle } from "lucide-react";
import type { Course } from "@/data/types";
import { chapterDone, examDone, usePlayer, visibleSteps } from "@/lib/player";
import { fmtMinutes, type CourseOutline } from "@/lib/outline";
import { useProgress } from "@/lib/progress";
import { cn } from "@/components/ui";
import { useHydrated } from "@/components/course/helpers";

/** DataCamp-style chapter list on the course page; each row opens that chapter in the player. */
export function LessonPlan({ course, outline: L }: { course: Course; outline: CourseOutline }) {
  const s = useProgress();
  const pl = usePlayer();
  const hydrated = useHydrated();
  const track = s.prefs.track;
  const current = hydrated ? pl.place[course.id]?.ch : undefined;
  const firstOpen = hydrated ? L.chapters.find((ch) => !chapterDone(course, ch, s))?.id : undefined;

  return (
    <section aria-labelledby="lesson-plan-title">
      <h2 id="lesson-plan-title" className="flex items-center gap-2 text-[22px] font-bold tracking-tight">
        <BookOpen size={20} aria-hidden /> Course chapters
      </h2>
      <p className="mt-1 text-[15px] text-muted">Lessons with a narrator, videos, readings and practice. Pass each chapter quiz to complete it: the site checks, you don&apos;t tick.</p>
      <ol className="mt-4 space-y-3">
        {L.chapters.map((ch, i) => {
          const steps = visibleSteps(course, ch, track);
          const count = (k: string) => steps.filter((x) => x.kind === k).length;
          const minutes = steps.reduce((a, x) => a + x.minutes, 0);
          const done = hydrated && chapterDone(course, ch, s);
          const best = pl.best[`${course.id}:${ch.id}`];
          const here = current ? current === ch.id : firstOpen === ch.id;
          return (
            <li key={ch.id}>
              <Link
                href={`/courses/${course.slug}/learn?ch=${ch.id}`}
                className={cn("group flex gap-4 rounded-lg border bg-surface p-4 shadow-card hover:border-line-strong sm:p-5", here ? "border-accent" : "border-line")}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold",
                    done ? "bg-ok text-surface" : here ? "bg-accent text-accent-ink" : "bg-surface-3 text-fg",
                  )}
                >
                  {done ? <Check size={18} strokeWidth={3} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-[17px] font-bold tracking-tight group-hover:underline">{ch.title}</span>
                    {done && <span className="rounded-md bg-ok-soft px-2 py-0.5 text-xs font-bold text-ok">Completed{best !== undefined ? ` · ${Math.round(best * 100)}%` : ""}</span>}
                  </span>
                  <span className="mt-1 block text-[15px] text-muted">{ch.summary}</span>
                  <span className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-semibold text-muted">
                    <Meta icon={BookOpen} n={count("lesson")} one="lesson" />
                    <Meta icon={PlayCircle} n={count("video")} one="video" />
                    <Meta icon={FileText} n={count("read")} one="reading" />
                    <Meta icon={Hammer} n={count("practice")} one="exercise" />
                    <span className="inline-flex items-center gap-1.5">
                      <ListChecks size={14} aria-hidden /> {ch.quizCount}-question quiz
                    </span>
                    {minutes > 0 && <span>~{fmtMinutes(minutes)} of content</span>}
                  </span>
                </span>
                <ArrowRight size={18} aria-hidden className="mt-2 shrink-0 text-muted group-hover:text-fg" />
              </Link>
            </li>
          );
        })}
        <li>
          <Link
            href={`/courses/${course.slug}/learn?ch=exam`}
            className="group flex items-center gap-4 rounded-lg border border-line bg-surface p-4 shadow-card hover:border-line-strong sm:p-5"
          >
            <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full", hydrated && examDone(course, s) ? "bg-ok text-surface" : "bg-ink text-ink-fg")}>
              {hydrated && examDone(course, s) ? <Check size={18} strokeWidth={3} /> : <GraduationCap size={18} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-[17px] font-bold tracking-tight group-hover:underline">Final exam</span>
              <span className="mt-1 block text-[15px] text-muted">{L.examCount} questions across the course. Passing completes the course self-test.</span>
            </span>
            <ArrowRight size={18} aria-hidden className="shrink-0 text-muted group-hover:text-fg" />
          </Link>
        </li>
      </ol>
    </section>
  );
}

function Meta({ icon: Icon, n, one }: { icon: typeof BookOpen; n: number; one: string }) {
  if (n === 0) return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon size={14} aria-hidden /> {n} {n === 1 ? one : one === "reading" ? "readings" : `${one}s`}
    </span>
  );
}
