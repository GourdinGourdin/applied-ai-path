// Key numbers for the marketing page, computed from the curriculum data (server-safe, no React).
import { projectsFor } from "@/components/projects/data";
import { designPrompts } from "@/data/content";
import type { Background, Course, Track } from "@/data/types";
import { allQuestions, courseHours, courseItems, courses, inTrack, xpForId } from "@/lib/curriculum";

/** Background the headline numbers are quoted for. */
export const FACT_BG: Background = "some";
/** Weekly hours used for the "how long" estimate; matches the default plan. */
export const DEFAULT_HPW = 15;

const allResources = courses.flatMap((c) => c.res);
/** Resources a track asks you to work through (the sprint cut, or the full program's core). */
const trackResources = (track: Track) =>
  courses.flatMap((c) => c.res.filter((r, i) => inTrack(c, "resource", i, track) && (track === "sprint" && c.sprint ? true : r.c === 1)));
const sprintResources = trackResources("sprint");
const trackHours = (bg: Background) => courses.reduce((a, c) => a + courseHours(c, bg).total, 0);
const sprintHours = (bg: Background) => courses.reduce((a, c) => a + courseHours(c, bg, "sprint").total, 0);
const months = (hours: number, hpw: number) => Math.round(hours / hpw / 4.345);

export const facts = {
  courses: courses.length,
  hours: trackHours(FACT_BG),
  hoursByBg: { new: trackHours("new"), some: trackHours("some"), dev: trackHours("dev") },
  monthsAtDefault: months(trackHours(FACT_BG), DEFAULT_HPW),
  monthsAt25: months(trackHours(FACT_BG), 25),
  projects: projectsFor("full").portfolio.length,
  /** The 3-month sprint, quoted for "some" at the default pace. */
  sprintHours: sprintHours(FACT_BG),
  sprintHoursByBg: { new: sprintHours("new"), some: sprintHours("some"), dev: sprintHours("dev") },
  sprintWeeks: Math.ceil(sprintHours(FACT_BG) / DEFAULT_HPW),
  sprintMonths: months(sprintHours(FACT_BG), DEFAULT_HPW),
  /** Same count the projects page and the track picker show for the sprint. */
  sprintProjects: projectsFor("sprint").portfolio.length,
  sprintResources: sprintResources.length,
  sprintFreeResources: sprintResources.filter((r) => r.k === "Free").length,
  questions: allQuestions.length,
  designPrompts: designPrompts.length,
  resources: allResources.length,
  freeResources: allResources.filter((r) => r.k === "Free").length,
  firstCourseHours: courseHours(courses[0], FACT_BG, "sprint").total,
};

/** Hours on the default (sprint) track for the default background. */
export const hoursFor = (c: Course) => courseHours(c, FACT_BG, "sprint").total;
export const fmt = (n: number) => n.toLocaleString("en-US");

/** Course 0 as it looks on day one, used by the product preview in the hero. */
const first = courses[0];
const firstItems = courseItems(first, FACT_BG, "sprint").filter((i) => i.counted && !i.optional);
export const preview = {
  course: first,
  totalItems: firstItems.length,
  /** The first core resources of course 0, with their real source and length. */
  nextUp: first.res
    .flatMap((r, i) => (inTrack(first, "resource", i, "sprint") ? [{ r, xp: xpForId(`${first.id}-r${i}`) }] : []))
    .slice(0, 3)
    .map(({ r, xp }) => ({ title: r.t, source: r.s, minutes: Math.round(r.h * 60), xp })),
};
