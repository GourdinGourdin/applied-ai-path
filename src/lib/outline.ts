import type { LessonCourse, LessonStep } from "@/data/lessons/types";

/** A chapter without its lesson text and questions: all the course page needs. */
export interface ChapterOutline {
  id: string;
  title: string;
  summary: string;
  topics: number[];
  steps: { kind: LessonStep["kind"]; minutes: number; res?: number; ex?: number }[];
  quizCount: number;
}
export interface CourseOutline {
  chapters: ChapterOutline[];
  examCount: number;
}

/**
 * Pages build this on the server from the full lessons. Client code must never import
 * "@/data/lessons" itself: that would ship every course's text to every page.
 */
export const outlineOf = (L: LessonCourse): CourseOutline => ({
  chapters: L.chapters.map((ch) => ({
    id: ch.id,
    title: ch.title,
    summary: ch.summary,
    topics: ch.topics,
    steps: ch.steps.map((s) => (s.kind === "practice" ? { kind: s.kind, minutes: 0, ex: s.ex } : { kind: s.kind, minutes: s.minutes, res: "res" in s ? s.res : undefined })),
    quizCount: ch.quiz.length,
  })),
  examCount: L.exam.length,
});

/** "45 min", "1.5 h", "30 h": long readings are courses and books, so minutes stop being readable. */
export const fmtMinutes = (m: number) => (m < 90 ? `${m} min` : `${Number((m / 60).toFixed(m < 600 ? 1 : 0))} h`);
