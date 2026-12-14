"use client";
import { CheckCircle2, Clock, History } from "lucide-react";
import { courseNumber } from "@/data/courses";
import { courseHours, courseProgress, courses, planCourses } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { CourseIcon } from "@/components/course-icon";
import { Button, Card, ProgressBar, SectionTitle, TextLink } from "@/components/ui";
import { pad2 } from "./bits";

/** Courses in progress as a dense list; if none are started yet, the next two on the plan. */
export function MyCourses({ s }: { s: ProgressState }) {
  const withP = courses.map((c) => ({ c, p: courseProgress(c, s) }));
  const inProgress = withP.filter(({ p }) => p.started && !p.finished);
  const planIds = new Set(planCourses(s.prefs).map((c) => c.id));
  const upcoming = withP.filter(({ c, p }) => planIds.has(c.id) && !p.started).slice(0, 2);
  const list = inProgress.length ? inProgress : upcoming;
  const finished = withP.filter(({ p }) => p.finished).length;

  return (
    <section aria-labelledby="my-courses-title">
      <SectionTitle
        icon={<History size={22} className="text-muted" aria-hidden />}
        title={<span id="my-courses-title">{inProgress.length ? "Pick up where you left off" : list.length ? "Start your next course" : "Your courses"}</span>}
        subtitle={inProgress.length ? `${inProgress.length} in progress${finished ? ` · ${finished} completed` : ""}` : finished ? `${finished} completed` : undefined}
        action={
          <TextLink href="/courses" className="min-h-10">
            See all <span aria-hidden>›</span>
          </TextLink>
        }
      />
      {list.length > 0 ? (
        <Card>
          <ul className="divide-y divide-line">
            {list.map(({ c, p }) => {
              const pct = Math.round(p.pct * 100);
              return (
                <li key={c.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-5">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <CourseIcon course={c} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="eyebrow">Course {pad2(courseNumber(c))}</div>
                      <h3 className="mt-0.5 font-bold leading-snug tracking-tight">{c.t}</h3>
                      {p.started ? (
                        <div className="mt-2 flex max-w-sm items-center gap-3">
                          <ProgressBar value={p.pct} height={6} className="flex-1" />
                          <span className="text-[13px] font-semibold tabular-nums">{pct}%</span>
                        </div>
                      ) : (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
                          <Clock size={15} aria-hidden /> About {courseHours(c, s.prefs.bg, s.prefs.track).total} h · {c.level}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
                    <Button href={`/courses/${c.slug}#syllabus`} variant="secondary" size="sm" className="h-10" aria-label={`Syllabus: ${c.t}`}>
                      Syllabus
                    </Button>
                    <Button href={`/courses/${c.slug}`} variant={p.started ? "primary" : "dark"} size="sm" className="h-10" aria-label={`${p.started ? "Continue" : "Start"}: ${c.t}`}>
                      {p.started ? "Continue" : "Start"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      ) : (
        <Card className="flex items-center gap-3 p-5 text-[15px] text-muted">
          <CheckCircle2 size={18} className="shrink-0 text-ok" aria-hidden /> Every course in your plan is complete. Open any of them from the catalog to review.
        </Card>
      )}
    </section>
  );
}
