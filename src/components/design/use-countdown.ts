"use client";
import { useEffect, useState } from "react";

export type CountdownStatus = "idle" | "running" | "paused" | "done";

/**
 * A pausable countdown. Elapsed time is computed from timestamps, not by counting ticks,
 * so it stays correct when the tab is in the background and timers are throttled.
 */
export function useCountdown(totalMs: number) {
  const [status, setStatus] = useState<CountdownStatus>("idle");
  /** elapsed ms banked before the current run */
  const [banked, setBanked] = useState(0);
  /** Date.now() when the current run started */
  const [startedAt, setStartedAt] = useState<number | null>(null);
  /** last tick time */
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (status !== "running" || startedAt === null) return;
    const tick = () => {
      const t = Date.now();
      if (banked + t - startedAt >= totalMs) {
        setBanked(totalMs);
        setStartedAt(null);
        setStatus("done");
      }
      setNow(t);
    };
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [status, startedAt, banked, totalMs]);

  const elapsed = Math.min(totalMs, status === "running" && startedAt !== null ? banked + Math.max(0, now - startedAt) : banked);

  const run = (from: number) => {
    const t = Date.now();
    setBanked(from);
    setStartedAt(t);
    setNow(t);
    setStatus("running");
  };

  return {
    status,
    elapsed,
    remaining: totalMs - elapsed,
    start() {
      if (status === "idle" || status === "paused") run(banked);
    },
    pause() {
      if (status !== "running" || startedAt === null) return;
      const b = Math.min(totalMs, banked + Math.max(0, Date.now() - startedAt));
      setBanked(b);
      setStartedAt(null);
      // Time can run out between throttled ticks (background tab), so pausing at zero finishes instead.
      setStatus(b >= totalMs ? "done" : "paused");
    },
    reset() {
      setStatus("idle");
      setBanked(0);
      setStartedAt(null);
    },
    restart() {
      run(0);
    },
  };
}
