"use client";
import { CheckCircle2 } from "lucide-react";
import { todayKey } from "@/lib/curriculum";
import { progressActions, type ProgressState } from "@/lib/progress";
import { Card, ProgressRing, cn } from "@/components/ui";
import { CardHead, fmtNum } from "./bits";

const GOALS = [50, 100, 200];

/** Today's XP against the daily goal, with a goal picker. Client-only: reads today's date. */
export function DailyGoal({ s }: { s: ProgressState }) {
  const today = s.xpLog[todayKey()] || 0;
  const goal = Math.max(1, s.prefs.dailyGoal || 100);
  const met = today >= goal;

  return (
    <Card id="daily-goal" className="flex h-full flex-col p-6">
      <section aria-labelledby="goal-title" className="flex h-full flex-col">
        <CardHead
          id="goal-title"
          title="Daily goal"
          sub={
            met ? (
              <span className="inline-flex items-center gap-1 font-medium text-ok">
                <CheckCircle2 size={14} aria-hidden /> Goal reached today
              </span>
            ) : (
              `${fmtNum(goal - today)} XP to go today`
            )
          }
        />
        <div className="flex flex-1 items-center justify-center py-6">
          <ProgressRing value={today / goal} size={152} stroke={14} color={met ? "var(--ok)" : "var(--accent)"}>
            <span className="text-center">
              <span className="block text-4xl font-bold tracking-tight tabular-nums">{fmtNum(today)}</span>
              <span className="block text-[13px] font-medium text-muted">of {fmtNum(goal)} XP</span>
            </span>
          </ProgressRing>
        </div>
        <div role="group" aria-labelledby="goal-picker-label">
          <p id="goal-picker-label" className="text-sm font-semibold">
            Set your daily goal
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {GOALS.map((g) => {
              const on = goal === g;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={on}
                  onClick={() => progressActions.setPrefs({ dailyGoal: g })}
                  className={cn(
                    "h-11 rounded-xl border text-sm font-semibold tabular-nums transition-colors",
                    on ? "border-fg bg-fg text-bg" : "border-line bg-surface hover:border-fg/40 hover:bg-surface-2",
                  )}
                >
                  {g} XP
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </Card>
  );
}
