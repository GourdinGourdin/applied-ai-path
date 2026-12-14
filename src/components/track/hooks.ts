"use client";
import { useSyncExternalStore } from "react";
import { todayKey } from "@/lib/curriculum";

/** Notify at the next local midnight, and when the tab becomes visible again (timers stall while a laptop sleeps). */
function subscribeDay(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const arm = () => {
    clearTimeout(timer);
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    timer = setTimeout(() => {
      onChange();
      arm();
    }, midnight.getTime() - now.getTime() + 1000);
  };
  const onVisible = () => {
    if (document.visibilityState !== "visible") return;
    onChange();
    arm();
  };
  arm();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

/**
 * Today as YYYY-MM-DD, or null on the server and during hydration.
 * The component re-renders when the day changes, so "today", streaks and the today marker never go stale in an open tab.
 */
export function useToday(): string | null {
  return useSyncExternalStore(subscribeDay, todayKey, () => null);
}

/**
 * False on the server and during hydration, true afterwards.
 * Gate anything that reads the clock or localStorage-backed dates behind it:
 * the server must not read the current time (cacheComponents) and must not render a different date than the browser.
 * Also re-renders the caller at midnight (see useToday).
 */
export function useHydrated() {
  return useToday() !== null;
}
