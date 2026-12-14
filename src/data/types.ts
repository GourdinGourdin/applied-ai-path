export type Background = "new" | "some" | "dev";
/** Which career track the learner follows: the 3-month sprint (curated cut) or the full program. */
export type Track = "sprint" | "full";
export type PerBackground = number | { new: number; some: number; dev: number };
export type Level = "Beginner" | "Intermediate" | "Advanced";
export type IconKey =
  | "compass"
  | "code"
  | "brain"
  | "plug"
  | "flask"
  | "library"
  | "bot"
  | "rocket"
  | "sliders"
  | "network"
  | "briefcase";

export interface Resource {
  /** title */ t: string;
  /** url */ u: string;
  /** source / provider */ s: string;
  /** price kind */ k: "Free" | "Paid" | "Freemium";
  /** estimated hours */ h: number;
  /** 1 = core, 0 = optional */ c: 0 | 1;
  /** who it counts for: "n" = beginners only, "ns" = beginners + some coding; absent = everyone */ w?: "n" | "ns";
  /** note */ n?: string;
}

export interface Project {
  t: string;
  h: PerBackground;
  d: string;
  /** acceptance criteria */ a: string[];
}

export interface Course {
  /** stable id used in progress item ids, e.g. "p5" */ id: string;
  slug: string;
  /** short name */ s: string;
  /** full title */ t: string;
  goal: string;
  why: string;
  topics: string[];
  res: Resource[];
  /** exercise hours */ xh: PerBackground;
  ex: string[];
  proj?: Project;
  /** self-test ("ready to move on when you can…") */ exit: string[];
  /** The 3-month sprint cut of this course: indices into res / ex / proj.a / exit. Absent = same as full. */
  sprint?: SprintCut;
  /** Items appended for the sprint only, hidden in the full track (indices into res / ex). */
  fullSkip?: { res?: number[]; ex?: number[] };
  level: Level;
  color: string;
  icon: IconKey;
  summary: string;
  skills: string[];
}

export interface Question {
  q: string;
  a: string;
}

export interface QuestionGroup {
  category: string;
  questions: Question[];
}

export type ItemKind = "topic" | "resource" | "exercise" | "project" | "exit" | "question";

export interface Item {
  id: string;
  kind: ItemKind;
  label: string;
  xp: number;
  courseId?: string;
}

export interface SprintCut {
  res: number[];
  ex: number[];
  /** sprint exercise hours */ xh: PerBackground;
  /** sprint project: hours and kept acceptance criteria, or null for no project in the sprint */
  proj: { h: PerBackground; a: number[] } | null;
  exit: number[];
}
