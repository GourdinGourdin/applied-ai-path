"use client";
import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * False on the server and during hydration, true afterwards.
 * Gate anything that reads the clock or localStorage-backed dates behind it:
 * the server must not read the current time (cacheComponents) and must not render a different date than the browser.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
