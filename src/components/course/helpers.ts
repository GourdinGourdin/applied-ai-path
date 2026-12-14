"use client";
// Small helpers shared by the catalog and the course page.
import { useSyncExternalStore } from "react";
import type { Background, Resource } from "@/data/types";

export const bgLabel: Record<Background, string> = {
  new: "New to coding",
  some: "Some coding",
  dev: "Professional developer",
};

/** Lower-case background label, safe against a corrupt stored value. */
export const bgName = (bg: Background) => (bgLabel[bg] ?? bgLabel.some).toLowerCase();

const noopSubscribe = () => () => {};

/**
 * False during server render and hydration, true afterwards.
 * Gate anything that reads the clock (dates, timeline) behind it: prerendering a
 * client component that reads the current time fails with cacheComponents on.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** "Beginners only" / "Skip if professional" tag for resources limited to some backgrounds. */
export function audienceTag(r: Resource) {
  if (r.w === "n") return "Beginners only";
  if (r.w === "ns") return "Skip if professional";
  return null;
}

export function fmtWeeks(hours: number, hpw: number) {
  const w = hours / (Number(hpw) >= 1 ? Number(hpw) : 1);
  if (w < 1) {
    const d = Math.max(1, Math.round(w * 7));
    return `About ${d} day${d === 1 ? "" : "s"}`;
  }
  const r = Math.round(w * 2) / 2;
  return `About ${r} week${r === 1 ? "" : "s"}`;
}

export const fmtNum = (n: number) => n.toLocaleString("en-US");

/** Smooth scroll unless the learner prefers reduced motion. */
export function scrollToEl(el: HTMLElement | null) {
  if (!el) return;
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
