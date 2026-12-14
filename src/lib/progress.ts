"use client";
// Learner progress, kept in localStorage and shared through a tiny external store.
import { useSyncExternalStore } from "react";
import type { Background, Track } from "@/data/types";
import { xpForId } from "./curriculum";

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
export const defaultPrefs: Prefs = { bg: "some", hpw: 15, start: "", fast: false, dailyGoal: 100, track: "sprint" };
const empty = (): ProgressState => ({ v: 1, done: {}, practice: {}, xpLog: {}, prefs: { ...defaultPrefs } });
const SERVER: ProgressState = empty();

function load(): ProgressState {
  if (typeof window === "undefined") return SERVER;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && raw.v === 1) return { ...empty(), ...raw, prefs: { ...defaultPrefs, ...raw.prefs } };
  } catch {}
  return empty();
}

let state: ProgressState = load();
const listeners = new Set<() => void>();

function commit(next: ProgressState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Read the whole progress state. Re-renders on every change. Server render gets an empty state. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, () => state, () => SERVER);
}

const today = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const progressActions = {
  /** Tick or untick an item ("p5-r3", "iq-0-2"). Its XP is added to (or removed from) today's log. */
  toggle(id: string, on?: boolean) {
    const xp = xpForId(id);
    const isOn = Boolean(state.done[id]);
    const want = on ?? !isOn;
    if (want === isOn) return;
    const done = { ...state.done };
    const key = today();
    const xpLog = { ...state.xpLog };
    if (want) {
      done[id] = Date.now();
      xpLog[key] = (xpLog[key] || 0) + xp;
    } else {
      delete done[id];
      xpLog[key] = Math.max(0, (xpLog[key] || 0) - xp);
    }
    commit({ ...state, done, xpLog });
  },
  setPrefs(p: Partial<Prefs>) {
    commit({ ...state, prefs: { ...state.prefs, ...p } });
  },
  ratePractice(qid: string, rating: "know" | "review") {
    commit({ ...state, practice: { ...state.practice, [qid]: rating } });
  },
  /** Export / import for moving progress between browsers. */
  exportJson: () => JSON.stringify(state),
  importJson(json: string) {
    const raw = JSON.parse(json);
    if (!raw || raw.v !== 1 || typeof raw.done !== "object") throw new Error("Not a progress file");
    commit({ ...empty(), ...raw, prefs: { ...defaultPrefs, ...raw.prefs } });
  },
  reset() {
    commit(empty());
  },
};
