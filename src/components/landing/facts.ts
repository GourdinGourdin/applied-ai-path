// Key numbers for the marketing page, computed from the curriculum data (server-safe, no React).
import { designPrompts, portfolio } from "@/data/content";
import type { Background, Course, Level } from "@/data/types";
import { XP, allQuestions, courseHours, courses } from "@/lib/curriculum";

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

export const levels: { level: Level; title: string; blurb: string }[] = [
  { level: "Beginner", title: "Foundations", blurb: "The software and model basics every later course builds on." },
  { level: "Intermediate", title: "Core applied AI", blurb: "The daily work: calling models well, measuring them, grounding them in data." },
  { level: "Advanced", title: "Advanced systems and career", blurb: "Agents, production, open models, system design and the job hunt." },
];

export const coursesAtLevel = (level: Level) => courses.filter((c) => c.level === level);
export const hoursFor = (c: Course) => courseHours(c, FACT_BG).total;

/** The very first thing a new learner does, shown in the hero preview. */
const firstRes = courses[0].res.find((r) => r.c === 1) ?? courses[0].res[0];
export const firstItem = {
  course: courses[0],
  title: firstRes.t,
  source: firstRes.s,
  minutes: Math.round(firstRes.h * 60),
  xp: XP.resource,
};
