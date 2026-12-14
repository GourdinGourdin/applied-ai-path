// Track-level helpers shared by the career track widgets. Pure functions, no React.
import type { Course } from "@/data/types";
import { courseProgress, currentCourse, planCourses } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";

export type CourseStatus = "completed" | "in-progress" | "up-next" | "postponed" | "not-started";

export const statusLabel: Record<CourseStatus, string> = {
  completed: "Completed",
  "in-progress": "In progress",
  "up-next": "Up next",
  postponed: "Postponed",
  "not-started": "Not started",
};

/** Where a course stands for this learner. The current course is "in progress" once anything is ticked, "up next" before. */
export function courseStatus(c: Course, s: ProgressState, current: Course | undefined = currentCourse(s)): CourseStatus {
  const p = courseProgress(c, s);
  if (p.finished) return "completed";
  if (s.prefs.fast && c.id === "p8") return "postponed";
  if (current?.id === c.id) return p.started ? "in-progress" : "up-next";
  if (p.started) return "in-progress";
  return "not-started";
}

/** Progress over the courses in the learner's plan (fast track leaves p8 out). */
export function trackProgress(s: ProgressState) {
  const plan = planCourses(s.prefs);
  let done = 0;
  let total = 0;
  let finished = 0;
  for (const c of plan) {
    const p = courseProgress(c, s);
    done += p.done;
    total += p.total;
    if (p.finished) finished += 1;
  }
  return { count: plan.length, finished, done, total, pct: total ? done / total : 0 };
}

/** "Start course" / "Continue" / "Review" / "Preview" for a course button. */
export function courseCta(status: CourseStatus) {
  if (status === "completed") return "Review";
  if (status === "in-progress") return "Continue";
  if (status === "up-next") return "Start course";
  return "Preview";
}
