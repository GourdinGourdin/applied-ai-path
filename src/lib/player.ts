"use client";
/**
 * Course player state: where the learner is in each course and their best quiz scores.
 * Kept apart from the progress store (aap-progress-v1) because it's resumable UI state, not
 * progress: completing items still goes through progressActions so XP, streaks and the plan update.
 */
import { useSyncExternalStore } from "react";
import type { Course } from "@/data/types";
import type { LessonStep } from "@/data/lessons/types";
import { courseById } from "@/data/courses";
import { inTrack } from "./curriculum";
import { progressActions, type ProgressState } from "./progress";
import type { Track } from "@/data/types";

const KEY = "aap-player-v1";

export interface CoursePlace {
  /** chapter id ("c1") or "exam" */
  ch: string;
  /** step index in the chapter; steps.length = the quiz */
  step: number;
}
export interface PlayerState {
  place: Record<string, CoursePlace>;
  /** best score 0..1 per "p5:c2", "p5:exam", "p5:x3" */
  best: Record<string, number>;
}

const empty = (): PlayerState => ({ place: {}, best: {} });
const serverSnapshot = empty();
let state: PlayerState = serverSnapshot;
let loaded = false;
const listeners = new Set<() => void>();

function sanitize(raw: unknown): PlayerState {
  const out = empty();
  if (!raw || typeof raw !== "object") return out;
  const r = raw as Partial<PlayerState>;
  if (r.place && typeof r.place === "object")
    for (const [k, v] of Object.entries(r.place))
      if (v && typeof v === "object" && typeof v.ch === "string" && Number.isInteger(v.step) && v.step >= 0) out.place[k] = { ch: v.ch, step: v.step };
  if (r.best && typeof r.best === "object")
    for (const [k, v] of Object.entries(r.best)) if (typeof v === "number" && v >= 0 && v <= 1) out.best[k] = v;
  return out;
}

function load() {
  try {
    state = sanitize(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {
    state = empty();
  }
  loaded = true;
}

function commit(next: PlayerState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  if (!loaded) load();
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      load();
      listeners.forEach((x) => x());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePlayer(): PlayerState {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (!loaded) load();
      return state;
    },
    () => serverSnapshot,
  );
}

export const playerActions = {
  setPlace(courseId: string, place: CoursePlace) {
    const cur = state.place[courseId];
    if (cur && cur.ch === place.ch && cur.step === place.step) return;
    commit({ ...state, place: { ...state.place, [courseId]: place } });
  },
  recordScore(key: string, score: number) {
    if ((state.best[key] ?? -1) >= score) return;
    commit({ ...state, best: { ...state.best, [key]: score } });
  },
  /** What is stored now, read again so changes from another tab are included. */
  snapshot(): PlayerState {
    load();
    return state;
  },
  /** Replace everything with a backup's copy. Wrongly typed entries and unknown courses are dropped. */
  restore(raw: unknown) {
    const s = sanitize(raw);
    const known = <T,>(m: Record<string, T>) => Object.fromEntries(Object.entries(m).filter(([k]) => courseById(k.split(":")[0])));
    commit({ place: known(s.place), best: known(s.best) });
  },
  reset() {
    commit({ place: {}, best: {} });
  },
};

type AnyStep = { kind: LessonStep["kind"]; res?: number; ex?: number };
type AnyChapter<S extends AnyStep> = { topics: number[]; steps: S[] };

/** Is this step shown on the learner's track? Resources and exercises outside the track are hidden. */
export function stepInTrack(c: Course, s: AnyStep, track: Track) {
  if (s.res !== undefined) return inTrack(c, "resource", s.res, track);
  if (s.ex !== undefined) return inTrack(c, "exercise", s.ex, track);
  return true;
}

export const visibleSteps = <S extends AnyStep>(c: Course, ch: AnyChapter<S>, track: Track): S[] => ch.steps.filter((s) => stepInTrack(c, s, track));

/** Item ids a chapter's quiz completes: its topics and the resources it presents on this track. */
export function chapterItemIds(c: Course, ch: AnyChapter<AnyStep>, track: Track) {
  const ids = ch.topics.map((t) => `${c.id}-t${t}`);
  for (const s of visibleSteps(c, ch, track)) if (s.res !== undefined) ids.push(`${c.id}-r${s.res}`);
  return ids;
}

export const examItemIds = (c: Course, track: Track) => c.exit.flatMap((_, i) => (inTrack(c, "exit", i, track) ? [`${c.id}-e${i}`] : []));

/** A chapter counts as complete when every item its quiz completes is done. */
export const chapterDone = (c: Course, ch: AnyChapter<AnyStep>, s: ProgressState) => chapterItemIds(c, ch, s.prefs.track).every((id) => Boolean(s.done[id]));
export const examDone = (c: Course, s: ProgressState) => examItemIds(c, s.prefs.track).every((id) => Boolean(s.done[id]));

/** Mark items done (never un-ticks). Returns the ids that were newly completed. */
export function completeItems(ids: string[], s: ProgressState) {
  const fresh = ids.filter((id) => !s.done[id]);
  for (const id of fresh) progressActions.toggle(id, true);
  return fresh;
}
