export type Background = "new" | "some" | "dev";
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
