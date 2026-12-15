"use client";
/** Which repository the learner linked for each course project, and what the last check found. */
import { useSyncExternalStore } from "react";
import type { RepoReport } from "./rules";

const KEY = "aap-repos-v1";

export interface LinkedRepo {
  url: string;
  checkedAt?: number;
  sha?: string;
  report?: RepoReport;
}
type State = Record<string, LinkedRepo>;

const EMPTY: State = {};
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Rebuilds the state from storage field by field, so an old or edited entry can't break the page. */
export function sanitizeRepos(raw: unknown): State {
  const out: State = {};
  if (!isObj(raw)) return out;
  for (const [id, v] of Object.entries(raw)) {
    if (!isObj(v) || typeof v.url !== "string") continue;
    out[id] = { url: v.url };
    const r = v.report;
    if (typeof v.checkedAt !== "number" || !isObj(r) || !isObj(r.criteria) || !Array.isArray(r.passed) || !Array.isArray(r.warnings)) continue;
    const ok = Object.values(r.criteria).every((l) => Array.isArray(l) && l.every((x) => isObj(x) && typeof x.label === "string" && typeof x.fix === "string" && typeof x.ok === "boolean"));
    if (ok) out[id] = { url: v.url, checkedAt: v.checkedAt, sha: typeof v.sha === "string" ? v.sha : undefined, report: r as unknown as RepoReport };
  }
  return out;
}

function load() {
  try {
    state = sanitizeRepos(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {
    state = EMPTY;
  }
  loaded = true;
}

function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY && e.key !== null) return;
    load();
    listeners.forEach((l) => l());
  });

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useLinkedRepos = (): State =>
  useSyncExternalStore(
    subscribe,
    () => {
      if (!loaded) load();
      return state;
    },
    () => EMPTY,
  );

export const repoActions = {
  save(courseId: string, repo: LinkedRepo) {
    commit({ ...state, [courseId]: repo });
  },
  reset() {
    commit({});
  },
};
