import type { LessonCourse } from "./types";
import { lessons as p0 } from "./p0";
import { lessons as p1 } from "./p1";
import { lessons as p2 } from "./p2";
import { lessons as p3 } from "./p3";
import { lessons as p4 } from "./p4";
import { lessons as p5 } from "./p5";
import { lessons as p6 } from "./p6";
import { lessons as p7 } from "./p7";
import { lessons as p8 } from "./p8";
import { lessons as p9 } from "./p9";
import { lessons as p10 } from "./p10";

export const lessonsByCourse: Record<string, LessonCourse> = { p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10 };
export * from "./types";
