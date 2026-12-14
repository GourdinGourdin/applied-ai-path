// Pure functions over the curriculum + a progress snapshot. No React here.
import { courses, courseById } from "@/data/courses";
import { questionBank } from "@/data/raw";
import type { Background, Course, Item, PerBackground, Resource, Track } from "@/data/types";
import type { Prefs, ProgressState } from "./progress";

export const XP = { topic: 10, resource: 25, optionalResource: 15, exercise: 50, project: 80, exit: 40, question: 20 } as const;
export const BUFFER = 1.15;

export const hv = (v: PerBackground | undefined, bg: Background) => (v && typeof v === "object" ? v[bg] : v || 0);
export const counted = (r: Resource, bg: Background) => r.c === 1 && (!r.w || r.w.includes(bg[0]));
export const round5 = (x: number) => Math.max(5, Math.round(x / 5) * 5);
export const fmtH = (x: number) => (Math.round(x * 10) / 10).toString();

/** The two career tracks. Same courses and item ids; the sprint uses a curated cut of each course. */
export const TRACKS: Record<Track, { name: string; short: string; blurb: string }> = {
  sprint: { name: "3-month sprint", short: "Sprint", blurb: "The essentials of every course, curated to fit about 13 weeks at 15 hours a week." },
  full: { name: "Full program", short: "Full", blurb: "Every resource, exercise and project, for depth. About a year at 15 hours a week." },
};

/** Is item i of the given kind part of this track? Ticks are shared between tracks because ids don't change. */
export function inTrack(c: Course, kind: "resource" | "exercise" | "project" | "exit", i: number, track: Track = "full") {
  if (track === "full") {
    if (kind === "resource") return !c.fullSkip?.res?.includes(i);
    if (kind === "exercise") return !c.fullSkip?.ex?.includes(i);
    return true;
  }
  const sp = c.sprint;
  if (!sp) return kind === "resource" ? !c.fullSkip?.res?.includes(i) : kind === "exercise" ? !c.fullSkip?.ex?.includes(i) : true;
  if (kind === "resource") return sp.res.includes(i);
  if (kind === "exercise") return sp.ex.includes(i);
  if (kind === "project") return Boolean(sp.proj?.a.includes(i));
  return sp.exit.includes(i);
}

/** Resource counts toward hours/progress: core (or picked for the sprint) and meant for this background. */
export function countedIn(c: Course, i: number, bg: Background, track: Track = "full") {
  const r = c.res[i];
  if (!r || !inTrack(c, "resource", i, track)) return false;
  const audience = !r.w || r.w.includes(bg[0]);
  return (track === "sprint" && c.sprint ? true : r.c === 1) && audience;
}

/** The course project as it applies to a track (null when the sprint drops it). */
export function courseProject(c: Course, track: Track = "full") {
  if (!c.proj) return null;
  if (track === "sprint" && c.sprint) {
    if (!c.sprint.proj) return null;
    return { ...c.proj, h: c.sprint.proj.h, a: c.proj.a.filter((_, i) => c.sprint!.proj!.a.includes(i)) };
  }
  return c.proj;
}

/** Hours for a course: learn = counted resource hours, build = exercises + project, total adds a 15% buffer. */
export function courseHours(c: Course, bg: Background, track: Track = "full") {
  const learn = c.res.reduce((a, _r, i) => a + (countedIn(c, i, bg, track) ? c.res[i].h : 0), 0);
  const sp = track === "sprint" ? c.sprint : undefined;
  const ex = hv(sp ? sp.xh : c.xh, bg);
  const pr = sp ? (sp.proj ? hv(sp.proj.h, bg) : 0) : c.proj ? hv(c.proj.h, bg) : 0;
  return { learn, ex, pr, total: round5((learn + ex + pr) * BUFFER) };
}

/** Every checkable item in a course for a track, in syllabus order. Optional resources are included but flagged. */
export function courseItems(c: Course, bg: Background, track: Track = "full"): (Item & { optional?: boolean; counted: boolean })[] {
  const out: (Item & { optional?: boolean; counted: boolean })[] = [];
  const sprintCut = track === "sprint" && Boolean(c.sprint);
  c.topics.forEach((t, i) => out.push({ id: `${c.id}-t${i}`, kind: "topic", label: t, xp: XP.topic, courseId: c.id, counted: true }));
  c.res.forEach((r, i) => {
    if (!inTrack(c, "resource", i, track)) return;
    const optional = sprintCut ? false : !r.c;
    out.push({ id: `${c.id}-r${i}`, kind: "resource", label: r.t, xp: r.c ? XP.resource : XP.optionalResource, courseId: c.id, optional, counted: countedIn(c, i, bg, track) });
  });
  c.ex.forEach((t, i) => inTrack(c, "exercise", i, track) && out.push({ id: `${c.id}-x${i}`, kind: "exercise", label: t, xp: XP.exercise, courseId: c.id, counted: true }));
  c.proj?.a.forEach((t, i) => inTrack(c, "project", i, track) && out.push({ id: `${c.id}-a${i}`, kind: "project", label: t, xp: XP.project, courseId: c.id, counted: true }));
  c.exit.forEach((t, i) => inTrack(c, "exit", i, track) && out.push({ id: `${c.id}-e${i}`, kind: "exit", label: t, xp: XP.exit, courseId: c.id, counted: true }));
  return out;
}

/** XP for any item id ("p5-r3", "iq-2-4"). */
export function xpForId(id: string): number {
  if (id.startsWith("iq-")) return XP.question;
  const m = /^(p\d+)-([trxae])(\d+)$/.exec(id);
  if (!m) return 0;
  const [, cid, k, n] = m;
  if (k === "t") return XP.topic;
  if (k === "x") return XP.exercise;
  if (k === "a") return XP.project;
  if (k === "e") return XP.exit;
  const r = courseById(cid)?.res[Number(n)];
  return r?.c ? XP.resource : XP.optionalResource;
}

export const isDone = (s: ProgressState, id: string) => Boolean(s.done[id]);

/** A course is finished when its whole self-test (exit criteria) is ticked. */
export const isFinished = (c: Course, s: ProgressState) => c.exit.every((_, i) => !inTrack(c, "exit", i, s.prefs.track) || isDone(s, `${c.id}-e${i}`));

export function courseProgress(c: Course, s: ProgressState) {
  const all = courseItems(c, s.prefs.bg, s.prefs.track);
  const items = all.filter((i) => i.counted && !i.optional);
  const done = items.filter((i) => isDone(s, i.id)).length;
  const xpEarned = all.reduce((a, i) => a + (isDone(s, i.id) ? i.xp : 0), 0);
  const xpTotal = items.reduce((a, i) => a + i.xp, 0);
  const finished = isFinished(c, s);
  const started = done > 0;
  return { done, total: items.length, pct: items.length ? done / items.length : 0, xpEarned, xpTotal, finished, started };
}

/** Courses in the plan (fast track drops p8). */
export const planCourses = (p: Prefs) => courses.filter((c) => !(p.fast && c.id === "p8"));

/** The course the learner is in: first unfinished course in the plan. */
export const currentCourse = (s: ProgressState) => planCourses(s.prefs).find((c) => !isFinished(c, s));

/** Next n unticked items of the current course, in a sensible order: resources, exercises, project, self-test. */
export function nextUp(s: ProgressState, n = 4) {
  const c = currentCourse(s);
  if (!c) return [];
  const order = ["resource", "exercise", "project", "exit"];
  return courseItems(c, s.prefs.bg, s.prefs.track)
    .filter((i) => i.counted && !i.optional && order.includes(i.kind) && !isDone(s, i.id))
    .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))
    .slice(0, n)
    .map((i) => ({ ...i, course: c }));
}

export const totalXp = (s: ProgressState) => Object.keys(s.done).reduce((a, id) => a + xpForId(id), 0);

/** Learner level from XP: every level needs 250 XP more than the previous one. */
export function levelFromXp(xp: number) {
  let level = 1;
  let need = 500;
  let floor = 0;
  while (xp >= floor + need) {
    floor += need;
    level += 1;
    need += 250;
  }
  return { level, intoLevel: xp - floor, levelSize: need };
}

/** Today as YYYY-MM-DD in local time. */
export function todayKey(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + Math.round(n));
  return x;
};
export const fmtDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const fmtMonth = (d: Date) => d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });

/** Consecutive days with activity, ending today (or yesterday if nothing yet today). */
export function streak(log: Record<string, number>) {
  let n = 0;
  const d = new Date();
  if (!(log[todayKey(d)] > 0)) d.setDate(d.getDate() - 1);
  while (log[todayKey(d)] > 0) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** XP earned per day for the last `days` days, oldest first. */
export function recentXp(log: Record<string, number>, days = 7) {
  const out: { key: string; date: Date; xp: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push({ key: todayKey(d), date: d, xp: log[todayKey(d)] || 0 });
  }
  return out;
}

export interface TimelineRow {
  course: Course;
  hours: number;
  startHour: number;
  start: Date;
  end: Date;
  weeks: number;
}

/** Calendar plan for the whole track from the learner's prefs. */
export function timeline(p: Prefs) {
  const start = parseDay(p.start || todayKey());
  let acc = 0;
  const rows: TimelineRow[] = planCourses(p).map((c) => {
    const hours = courseHours(c, p.bg, p.track).total;
    const r = { course: c, hours, startHour: acc, start: addDays(start, (acc / p.hpw) * 7), end: addDays(start, ((acc + hours) / p.hpw) * 7), weeks: hours / p.hpw };
    acc += hours;
    return r;
  });
  const weeks = acc / p.hpw;
  const end = addDays(start, weeks * 7);
  const applyRow = rows.find((r) => r.course.id === "p9");
  return { rows, totalHours: acc, weeks, months: weeks / 4.345, start, end, applyFrom: applyRow?.start };
}

/** Syllabus chapters for a course page. */
export function chapters(c: Course, bg: Background, track: Track = "full") {
  const h = courseHours(c, bg, track);
  const items = courseItems(c, bg, track);
  const proj = courseProject(c, track);
  const pick = (k: Item["kind"]) => items.filter((i) => i.kind === k);
  const list = [
    { key: "concepts", title: "Core concepts", description: "What you need to understand, not just recognise.", items: pick("topic"), hours: null as number | null },
    { key: "resources", title: "Learn: guided resources", description: track === "sprint" && c.sprint ? "The essential reads and videos for the 3-month sprint." : "Hand-picked courses, docs, videos and books. Core first, optional for depth.", items: pick("resource"), hours: h.learn },
    { key: "exercises", title: "Practice: exercises", description: "Short, focused builds that make the concepts stick.", items: pick("exercise"), hours: h.ex },
  ];
  if (proj) list.push({ key: "project", title: `Project: ${proj.t}`, description: proj.d, items: pick("project"), hours: h.pr });
  list.push({ key: "assessment", title: "Assessment: ready to move on?", description: "Tick every line honestly. Finishing it completes the course.", items: pick("exit"), hours: null });
  return list;
}

export const allQuestions = questionBank.flatMap((g, gi) => g.questions.map((q, qi) => ({ ...q, id: `iq-${gi}-${qi}`, category: g.category })));

export { courses };
