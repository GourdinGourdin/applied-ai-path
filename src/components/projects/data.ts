// Joins the portfolio list with the course projects that back it. Pure data, no React.
import { portfolio } from "@/data/content";
import { courseById, courses } from "@/data/courses";
import type { Course, Track } from "@/data/types";
import { XP, courseHours, courseProject, inTrack } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";

export interface ProjectEntry {
  key: string;
  name: string;
  blurb: string;
  /** shorter blurb for the scaled-down sprint version */
  sprintBlurb?: string;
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
  sprintBlurb: "sprintBlurb" in p ? (p.sprintBlurb as string) : undefined,
  stack: p.stack,
  parts: (bundled[p.courseId] ?? [p.courseId]).map(courseById).filter((c): c is Course => Boolean(c?.proj)),
  portfolio: true,
}));

const covered = new Set(portfolioProjects.flatMap((e) => e.parts.map((c) => c.id)));

/** Course projects that are not portfolio pieces (for example p2's tiny GPT). */
export const learningProjects: ProjectEntry[] = courses
  .filter((c) => c.proj && !covered.has(c.id))
  .map((c) => ({ key: c.id, name: c.proj!.t, blurb: c.proj!.d, stack: [], parts: [c], portfolio: false }));

const keepForSprint = (e: ProjectEntry) => {
  const parts = e.parts.filter((c) => courseProject(c, "sprint"));
  return parts.length ? { ...e, parts, blurb: e.sprintBlurb ?? e.blurb } : null;
};

// Static data, so each track's lists are built once and keep stable identities across renders.
const byTrack: Record<Track, { portfolio: ProjectEntry[]; learning: ProjectEntry[] }> = {
  full: { portfolio: portfolioProjects, learning: learningProjects },
  sprint: {
    portfolio: portfolioProjects.map(keepForSprint).filter((e): e is ProjectEntry => Boolean(e)),
    learning: learningProjects.map(keepForSprint).filter((e): e is ProjectEntry => Boolean(e)),
  },
};

/** Portfolio and learning projects for a track: the sprint keeps only the projects its courses still build. */
export function projectsFor(track: Track) {
  return byTrack[track];
}

export const criteriaIds = (e: ProjectEntry, track: Track = "full") =>
  e.parts.flatMap((c) => (c.proj?.a ?? []).flatMap((_, i) => (inTrack(c, "project", i, track) ? [`${c.id}-a${i}`] : [])));

export type ProjectStatus = "not-started" | "in-progress" | "complete";

export function entryProgress(e: ProjectEntry, s: ProgressState) {
  const ids = criteriaIds(e, s.prefs.track);
  const ticked = ids.filter((id) => s.done[id]).length;
  const total = ids.length;
  const hours = e.parts.reduce((a, c) => a + courseHours(c, s.prefs.bg, s.prefs.track).pr, 0);
  const status: ProjectStatus = ticked === 0 ? "not-started" : ticked === total ? "complete" : "in-progress";
  return { ticked, total, pct: total ? ticked / total : 0, hours, status, xpTotal: total * XP.project, xpEarned: ticked * XP.project };
}
