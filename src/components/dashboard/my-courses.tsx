"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { courseProgress, courses, planCourses } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { CourseCard } from "@/components/course-card";
import { SectionTitle } from "@/components/ui";
import { textLink } from "./bits";

/** Courses in progress first, then the next two the learner hasn't started. */
export function MyCourses({ s }: { s: ProgressState }) {
  const withP = courses.map((c) => ({ c, p: courseProgress(c, s) }));
  const inProgress = withP.filter(({ p }) => p.started && !p.finished).map(({ c }) => c);
  const planIds = new Set(planCourses(s.prefs).map((c) => c.id));
  const upcoming = withP
    .filter(({ c, p }) => planIds.has(c.id) && !p.started && !p.finished)
    .slice(0, 2)
    .map(({ c }) => c);
  const list = [...inProgress, ...upcoming];
  const finished = withP.filter(({ p }) => p.finished).length;

  return (
    <section aria-labelledby="my-courses-title">
      <SectionTitle
        title={<span id="my-courses-title">My courses</span>}
        subtitle={
          inProgress.length
            ? `${inProgress.length} in progress${finished ? ` · ${finished} completed` : ""}`
            : finished
              ? `${finished} completed. Here's what comes next.`
              : "Your first courses on the track."
        }
        action={
          <Link href="/courses" className={textLink}>
            View all courses <ArrowRight size={14} aria-hidden />
          </Link>
        }
      />
      {list.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <li key={c.id}>
              <CourseCard course={c} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-line bg-surface p-6 text-muted">Every course is complete. Open any of them from the catalog to review.</p>
      )}
    </section>
  );
}
