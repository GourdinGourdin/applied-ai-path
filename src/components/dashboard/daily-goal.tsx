"use client";
import { CheckCircle2 } from "lucide-react";
import { todayKey } from "@/lib/curriculum";
import { progressActions, type ProgressState } from "@/lib/progress";
import { Chip, ProgressRing } from "@/components/ui";
import { RailCard, fmtNum } from "./bits";

const GOALS = [50, 100, 200];

/** Today's XP against the daily goal, with a goal picker. Client-only: reads today's date. */
export function DailyGoal({ s }: { s: ProgressState }) {
  const today = s.xpLog[todayKey()] || 0;
  const goal = Math.max(1, s.prefs.dailyGoal || 100);
  const met = today >= goal;

  return (
    <RailCard id="goal-title" title="Daily goal">
      <div className="mt-4 flex items-center gap-4">
        <ProgressRing value={today / goal} size={68} stroke={7} color={met ? "var(--ok)" : "var(--accent)"} className="shrink-0">
          <span className="text-[13px] font-bold tabular-nums">{Math.min(100, Math.round((today / goal) * 100))}%</span>
        </ProgressRing>
        <div className="min-w-0">
          <p className="font-bold tabular-nums">
            {fmtNum(today)} of {fmtNum(goal)} XP today
          </p>
          <p className="mt-0.5 text-sm text-muted">
            {met ? (
              <span className="inline-flex items-center gap-1 font-medium text-ok">
                <CheckCircle2 size={14} aria-hidden /> Goal reached
              </span>
            ) : (
              `${fmtNum(goal - today)} XP to go`
            )}
          </p>
        </div>
      </div>
      <div role="group" aria-labelledby="goal-picker-label" className="mt-4 border-t border-line pt-4">
        <p id="goal-picker-label" className="eyebrow">
          Set your goal
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <Chip key={g} active={goal === g} onClick={() => progressActions.setPrefs({ dailyGoal: g })} className="tabular-nums">
              {g} XP
            </Chip>
          ))}
        </div>
      </div>
    </RailCard>
  );
}
