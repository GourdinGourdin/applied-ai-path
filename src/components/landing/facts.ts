// Key numbers for the marketing page, computed from the curriculum data (server-safe, no React).
import { designPrompts, portfolio } from "@/data/content";
import type { Background, Course } from "@/data/types";
import { XP, allQuestions, courseHours, courseItems, courses } from "@/lib/curriculum";

/** Background the headline numbers are quoted for. */
export const FACT_BG: Background = "some";
/** Weekly hours used for the "how long" estimate; matches the default plan. */
export const DEFAULT_HPW = 15;

const allResources = courses.flatMap((c) => c.res);
const trackHours = (bg: Background) => courses.reduce((a, c) => a + courseHours(c, bg).total, 0);
const months = (hours: number, hpw: number) => Math.round(hours / hpw / 4.345);

export const facts = {
  courses: courses.length,
  hours: trackHours(FACT_BG),
  hoursByBg: { new: trackHours("new"), some: trackHours("some"), dev: trackHours("dev") },
  monthsAtDefault: months(trackHours(FACT_BG), DEFAULT_HPW),
  monthsAt25: months(trackHours(FACT_BG), 25),
  projects: portfolio.length,
  questions: allQuestions.length,
  designPrompts: designPrompts.length,
  resources: allResources.length,
  freeResources: allResources.filter((r) => r.k === "Free").length,
  firstCourseHours: courseHours(courses[0], FACT_BG).total,
};

export const hoursFor = (c: Course) => courseHours(c, FACT_BG).total;
export const fmt = (n: number) => n.toLocaleString("en-US");

/** Course 0 as it looks on day one, used by the product preview in the hero. */
const first = courses[0];
const firstItems = courseItems(first, FACT_BG).filter((i) => i.counted && !i.optional);
export const preview = {
  course: first,
  totalItems: firstItems.length,
  /** The first core resources of course 0, with their real source and length. */
  nextUp: first.res
    .filter((r) => r.c === 1)
    .slice(0, 3)
    .map((r) => ({ title: r.t, source: r.s, minutes: Math.round(r.h * 60), xp: XP.resource })),
};
