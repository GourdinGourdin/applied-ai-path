"use client";
import { Flame, Zap } from "lucide-react";
import { levelFromXp, streak, todayKey, totalXp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { ProgressRing, cn } from "@/components/ui";
import { HeadLink, RailCard, bestStreak, fmtNum, plural } from "./bits";

/** Level avatar, greeting, streak and total XP, like a platform's "My activity" card. */
export function ActivityCard({ s }: { s: ProgressState }) {
  const xp = totalXp(s);
  const lv = levelFromXp(xp);
  const st = streak(s.xpLog);
  const best = bestStreak(s.xpLog);
  const activeToday = (s.xpLog[todayKey()] || 0) > 0;
  const isNew = Object.keys(s.done).length === 0 && Object.keys(s.practice).length === 0;

  return (
    <RailCard id="activity-title" title={<HeadLink href="/track">My activity</HeadLink>}>
      <div className="mt-4 flex items-center gap-4">
        <ProgressRing value={lv.intoLevel / lv.levelSize} size={60} stroke={4} className="shrink-0">
          <span className="grid size-12 place-items-center rounded-full bg-ink text-[15px] font-extrabold text-ink-fg">L{lv.level}</span>
        </ProgressRing>
        <div className="min-w-0">
          <p className="text-lg font-bold leading-tight tracking-tight">{isNew ? "Hey there!" : "Welcome back"}</p>
          <p className="mt-0.5 text-sm text-muted">
            Level {lv.level} · {fmtNum(lv.levelSize - lv.intoLevel)} XP to level {lv.level + 1}
          </p>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-2 divide-x divide-line border-t border-line pt-4">
        <div className="pr-4">
          <dt className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
            <Flame size={15} className={cn(activeToday ? "text-accent-text" : "text-muted")} aria-hidden /> Daily streak
          </dt>
          <dd className="mt-1 text-2xl font-bold leading-none tracking-tight tabular-nums">{plural(st, "day")}</dd>
          <dd className="mt-1 text-xs text-muted">{st === 0 ? "Earn XP today to start" : activeToday ? `Active today · best ${best}` : `Learn today to keep it · best ${best}`}</dd>
        </div>
        <div className="pl-4">
          <dt className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
            <Zap size={15} aria-hidden /> Total XP
          </dt>
          <dd className="mt-1 text-2xl font-bold leading-none tracking-tight tabular-nums">{fmtNum(xp)}</dd>
          <dd className="mt-1 text-xs text-muted">+{fmtNum(s.xpLog[todayKey()] || 0)} today</dd>
        </div>
      </dl>
    </RailCard>
  );
}
