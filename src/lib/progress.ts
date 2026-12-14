"use client";
// Learner progress, kept in localStorage and shared through a tiny external store.
import { useSyncExternalStore } from "react";
import type { Background, Track } from "@/data/types";
import { isDayKey, isKnownId, todayKey, xpForId } from "./curriculum";

export interface Prefs {
  bg: Background;
  /** hours per week, 5–50 */
  hpw: number;
  /** YYYY-MM-DD, empty = today */
  start: string;
  /** postpone fine-tuning (p8) until after you're hired */
  fast: boolean;
  /** daily XP goal */
  dailyGoal: number;
  /** "sprint" = 3-month track (default), "full" = the complete program */
  track: Track;
}

export interface ProgressState {
  v: 1;
  /** item id -> timestamp it was ticked */
  done: Record<string, number>;
  /** question id -> self-rating from practice mode */
  practice: Record<string, "know" | "review">;
  /** YYYY-MM-DD -> XP earned that day */
  xpLog: Record<string, number>;
  prefs: Prefs;
}

const KEY = "aap-progress-v1";
export const HPW_MIN = 5;
export const HPW_MAX = 50;
export const defaultPrefs: Prefs = { bg: "some", hpw: 15, start: "", fast: false, dailyGoal: 100, track: "sprint" };
const empty = (): ProgressState => ({ v: 1, done: {}, practice: {}, xpLog: {}, prefs: { ...defaultPrefs } });
const SERVER: ProgressState = empty();

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const BACKGROUNDS: readonly Background[] = ["new", "some", "dev"];
const TRACK_IDS: readonly Track[] = ["sprint", "full"];

/** Coerce stored or partial prefs into valid ones: unknown fields dropped, bad values replaced by defaults. */
export function sanitizePrefs(raw: unknown): Prefs {
  const p = isObj(raw) ? raw : {};
  return {
    bg: BACKGROUNDS.includes(p.bg as Background) ? (p.bg as Background) : defaultPrefs.bg,
    hpw: isNum(p.hpw) ? Math.min(HPW_MAX, Math.max(HPW_MIN, Math.round(p.hpw))) : defaultPrefs.hpw,
    start: typeof p.start === "string" && isDayKey(p.start) ? p.start : "",
    fast: p.fast === true,
    dailyGoal: isNum(p.dailyGoal) && p.dailyGoal >= 1 ? Math.min(10_000, Math.round(p.dailyGoal)) : defaultPrefs.dailyGoal,
    track: TRACK_IDS.includes(p.track as Track) ? (p.track as Track) : defaultPrefs.track,
  };
}

/**
 * Turn parsed JSON into a valid ProgressState, or null when it isn't a v1 progress object.
 * Entries with the wrong type are dropped. With `knownOnly`, ticks and ratings for ids that
 * aren't in the current curriculum are dropped too (used for imports; localStorage keeps them,
 * so a tab running an older build can't erase items a newer build added).
 */
export function sanitizeProgress(raw: unknown, knownOnly = false): ProgressState | null {
  if (!isObj(raw) || raw.v !== 1 || !isObj(raw.done)) return null;
  const keep = (id: string) => !knownOnly || isKnownId(id);
  const keepRating = (id: string) => !knownOnly || (id.startsWith("iq-") && isKnownId(id));
  const done: Record<string, number> = {};
  for (const [id, t] of Object.entries(raw.done)) if (isNum(t) && t > 0 && keep(id)) done[id] = t;
  const practice: ProgressState["practice"] = {};
  if (isObj(raw.practice)) for (const [id, r] of Object.entries(raw.practice)) if ((r === "know" || r === "review") && keepRating(id)) practice[id] = r;
  const xpLog: Record<string, number> = {};
  if (isObj(raw.xpLog)) for (const [day, xp] of Object.entries(raw.xpLog)) if (isDayKey(day) && isNum(xp) && xp >= 0) xpLog[day] = xp;
  return { v: 1, done, practice, xpLog, prefs: sanitizePrefs(raw.prefs) };
}

function load(): ProgressState {
  if (typeof window === "undefined") return SERVER;
  try {
    return sanitizeProgress(JSON.parse(localStorage.getItem(KEY) || "null")) ?? empty();
  } catch {
    return empty();
  }
}

let state: ProgressState = load();
/** False after a write to localStorage failed (quota, private mode, storage blocked): progress then lasts only until the tab closes. */
let storageOk = true;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function commit(next: ProgressState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false;
  }
  emit();
}

// Another tab changed progress (or cleared storage): reload once and tell every subscriber.
// Registered once per page, not per subscriber, so the store is never stale even while nothing is mounted.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e: StorageEvent) => {
    if (e.key !== null && e.key !== KEY) return;
    state = load();
    emit();
  });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => SERVER;

/** The raw store, for tests and non-React code. Snapshots are stable references until the next change. */
export const progressStore = { subscribe, getSnapshot, getServerSnapshot, storageOk: () => storageOk };

/** Read the whole progress state. Re-renders on every change. Server render and hydration get an empty state. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** False when the browser refused to save progress (storage full or blocked). Always true on the server. */
export function useStorageOk(): boolean {
  return useSyncExternalStore(subscribe, progressStore.storageOk, () => true);
}

export const progressActions = {
  /**
   * Tick or untick an item ("p5-r3", "iq-0-2"). Ticking adds its XP to today's log; unticking takes it
   * back from the day it was ticked, so undoing an old tick doesn't cost today's goal or streak.
   */
  toggle(id: string, on?: boolean) {
    const was = state.done[id];
    const isOn = Boolean(was);
    const want = on ?? !isOn;
    if (want === isOn) return;
    const xp = xpForId(id);
    const done = { ...state.done };
    const xpLog = { ...state.xpLog };
    if (want) {
      const now = Date.now();
      const key = todayKey(new Date(now));
      done[id] = now;
      xpLog[key] = (xpLog[key] || 0) + xp;
    } else {
      const key = todayKey(new Date(was));
      delete done[id];
      if (key in xpLog) xpLog[key] = Math.max(0, xpLog[key] - xp);
    }
    commit({ ...state, done, xpLog });
  },
  setPrefs(p: Partial<Prefs>) {
    commit({ ...state, prefs: sanitizePrefs({ ...state.prefs, ...p }) });
  },
  ratePractice(qid: string, rating: "know" | "review") {
    commit({ ...state, practice: { ...state.practice, [qid]: rating } });
  },
  /** Export / import for moving progress between browsers. */
  exportJson: () => JSON.stringify(state),
  /**
   * Replace progress with an export. Throws on anything that isn't a progress export; drops entries
   * with wrong types or ids this curriculum doesn't have. Returns how many ticks were kept and dropped.
   */
  importJson(json: string) {
    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      throw new Error("Not a progress file");
    }
    const next = sanitizeProgress(raw, true);
    if (!next) throw new Error("Not a progress file");
    commit(next);
    const items = Object.keys(next.done).length;
    return { items, dropped: Object.keys((raw as { done: object }).done).length - items };
  },
  reset() {
    commit(empty());
  },
};
