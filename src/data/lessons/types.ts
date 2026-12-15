/**
 * In-site course content: what the course player shows when a learner presses Start course.
 * A course is a list of chapters; each chapter teaches some of the course's topics with written
 * lessons (read aloud by the narrator), embedded videos and links to read, then a graded quiz.
 * Passing the quiz completes the chapter's topics and resources; practice checkpoints complete
 * exercises; the final exam completes the course self-test. Learners never tick these by hand.
 *
 * Indices (topics, res, ex) point into the course in src/data/raw.ts (+ sprint additions), so the
 * existing progress ids ("p5-t3", "p5-r2", "p5-x1", "p5-e0") stay the source of truth.
 */

/** A paragraph of lesson text. Inline `code` and **bold** are supported. */
export type Block =
  | { p: string }
  /** sub-heading inside a lesson */
  | { h: string }
  | { ul: string[] }
  | { ol: string[] }
  | { code: string; lang?: "python" | "bash" | "json" | "sql" | "text" | "yaml" | "typescript" }
  /** a highlighted tip or pitfall */
  | { tip: string }
  /** the one-sentence takeaway of a lesson */
  | { key: string };

export interface QuizQuestion {
  q: string;
  /** 3 or 4 options */
  options: string[];
  /** index of the correct option */
  answer: number;
  /** why the answer is right (and the tempting wrong one is wrong), shown after answering */
  explain: string;
}

export type LessonStep =
  | {
      kind: "lesson";
      title: string;
      minutes: number;
      body: Block[];
    }
  | {
      kind: "video";
      title: string;
      /** 11-char YouTube id, verified to exist and be embeddable */
      youtubeId: string;
      channel: string;
      minutes: number;
      /** seconds to start at */
      start?: number;
      /** one or two sentences: what to watch for */
      why: string;
      /** the course resource index this video is, if it is one */
      res?: number;
    }
  | {
      kind: "read";
      title: string;
      url: string;
      source: string;
      minutes: number;
      /** what to read and what to take from it */
      why: string;
      /** the course resource index this is */
      res?: number;
    }
  | {
      kind: "practice";
      /** the course exercise index this is */
      ex: number;
      title: string;
      brief: string;
      /** concrete steps to do it */
      steps: string[];
      /** 2-3 questions you can answer once you've done it; passing completes the exercise */
      check: QuizQuestion[];
    };

export interface LessonChapter {
  /** "c1", "c2", … stable */
  id: string;
  title: string;
  /** one sentence */
  summary: string;
  /** topic indices this chapter teaches */
  topics: number[];
  /** shown on the completion screen: "You can now …" */
  outcomes: string[];
  steps: LessonStep[];
  /** 5-8 questions; 80% to pass */
  quiz: QuizQuestion[];
}

export interface LessonCourse {
  courseId: string;
  chapters: LessonChapter[];
  /** 8-12 questions across the course; 80% to pass completes the self-test */
  exam: QuizQuestion[];
}

export const PASS_MARK = 0.8;
