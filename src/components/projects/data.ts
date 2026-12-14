// Joins the portfolio list with the course projects that back it. Pure data, no React.
import { portfolio } from "@/data/content";
import { courseById, courses } from "@/data/courses";
import type { Course } from "@/data/types";
import { XP, courseHours } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";

export interface ProjectEntry {
  key: string;
  name: string;
  blurb: string;
  stack: string[];
  /** Courses whose project criteria make up this entry, in syllabus order. */
  parts: Course[];
  portfolio: boolean;
}

/**
 * Portfolio entries backed by more than one course project.
 * "Design doc + portfolio" is p9's design doc plus p10's portfolio polish.
 */
const bundled: Record<string, string[]> = { p10: ["p9", "p10"] };

export const portfolioProjects: ProjectEntry[] = portfolio.map((p) => ({
  key: p.courseId,
  name: p.name,
  blurb: p.blurb,
  stack: p.stack,
  parts: (bundled[p.courseId] ?? [p.courseId]).map(courseById).filter((c): c is Course => Boolean(c?.proj)),
  portfolio: true,
}));

const covered = new Set(portfolioProjects.flatMap((e) => e.parts.map((c) => c.id)));

/** Course projects that are not portfolio pieces (for example p2's tiny GPT). */
export const learningProjects: ProjectEntry[] = courses
  .filter((c) => c.proj && !covered.has(c.id))
  .map((c) => ({ key: c.id, name: c.proj!.t, blurb: c.proj!.d, stack: [], parts: [c], portfolio: false }));

export const criteriaIds = (e: ProjectEntry) => e.parts.flatMap((c) => (c.proj?.a ?? []).map((_, i) => `${c.id}-a${i}`));

export type ProjectStatus = "not-started" | "in-progress" | "complete";

export function entryProgress(e: ProjectEntry, s: ProgressState) {
  const ids = criteriaIds(e);
  const ticked = ids.filter((id) => s.done[id]).length;
  const total = ids.length;
  const hours = e.parts.reduce((a, c) => a + courseHours(c, s.prefs.bg).pr, 0);
  const status: ProjectStatus = ticked === 0 ? "not-started" : ticked === total ? "complete" : "in-progress";
  return { ticked, total, pct: total ? ticked / total : 0, hours, status, xpTotal: total * XP.project, xpEarned: ticked * XP.project };
}
