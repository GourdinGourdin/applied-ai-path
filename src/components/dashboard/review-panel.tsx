"use client";
import Link from "next/link";
import { Code, MessageSquare, type LucideIcon } from "lucide-react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { allQuestions, courseItems, isDone } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { Pill, TextLink } from "@/components/ui";
import { fmtNum, pad2 } from "./bits";

interface ReviewItem {
  key: string;
  eyebrow: string;
  title: string;
  meta: string;
  href: string;
  icon: LucideIcon;
}

/** Interview categories ordered by what needs work: questions marked "review" first, then unseen ones. */
function categoryStats(s: ProgressState) {
  const map = new Map<string, { name: string; review: number; unseen: number }>();
  for (const q of allQuestions) {
    const row = map.get(q.category) ?? { name: q.category, review: 0, unseen: 0 };
    const r = s.practice[q.id];
    if (r === "review") row.review += 1;
    else if (!r) row.unseen += 1;
    map.set(q.category, row);
  }
  return [...map.values()].filter((c) => c.review + c.unseen > 0).sort((a, b) => b.review - a.review || b.unseen - a.unseen);
}

/** "Review" block: small practice cards built from interview ratings and the current course's next exercise. */
export function ReviewPanel({ s, course }: { s: ProgressState; course?: Course }) {
  const cats = categoryStats(s);
  const pending = cats.reduce((a, c) => a + c.review + c.unseen, 0);
  const exercise = course ? courseItems(course, s.prefs.bg, s.prefs.track).find((i) => i.kind === "exercise" && !isDone(s, i.id)) : undefined;

  const items: ReviewItem[] = [];
  if (exercise && course)
    items.push({
      key: exercise.id,
      eyebrow: `Exercise · Course ${pad2(courseNumber(course))}`,
      title: exercise.label,
      meta: `+${exercise.xp} XP`,
      href: `/courses/${course.slug}#syllabus`,
      icon: Code,
    });
  for (const c of cats.slice(0, 3 - items.length))
    items.push({
      key: c.name,
      eyebrow: "Practice",
      title: c.name,
      meta: [c.review && `${fmtNum(c.review)} to review`, c.unseen && `${fmtNum(c.unseen)} not seen`].filter(Boolean).join(" · "),
      href: "/practice",
      icon: MessageSquare,
    });

  return (
    <section aria-labelledby="review-title" className="rounded-lg bg-surface-2 p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 id="review-title" className="flex items-center gap-2 text-xl font-bold tracking-tight">
            Review
            {pending > 0 && (
              <Pill tone="accent" className="tabular-nums">
                {pending}
                <span className="sr-only"> interview questions to practice</span>
              </Pill>
            )}
          </h2>
          <p className="mt-0.5 text-[15px] text-muted">Practice what you&apos;ve learned</p>
        </div>
        <TextLink href="/practice" className="min-h-10">
          All practice <span aria-hidden>›</span>
        </TextLink>
      </div>

      {items.length > 0 ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {items.map((it) => (
            <li key={it.key}>
              <Link
                href={it.href}
                className="group flex h-full flex-col rounded-lg border border-line bg-surface p-4 shadow-card transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-lift"
              >
                <span className="eyebrow flex items-center gap-1.5">
                  <it.icon size={14} aria-hidden /> {it.eyebrow}
                </span>
                <span className="mt-2 line-clamp-3 text-[15px] font-bold leading-snug group-hover:underline group-hover:underline-offset-4">{it.title}</span>
                <span className="mt-auto pt-3 text-[13px] text-muted">{it.meta}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-lg border border-line bg-surface p-4 text-[15px] text-muted">
          {course
            ? `You know every interview question and have done every exercise in course ${pad2(courseNumber(course))}. Finish the rest of the course to move on.`
            : "You know every interview question and the track is done. Browse the bank any time to stay sharp."}
        </p>
      )}
    </section>
  );
}
