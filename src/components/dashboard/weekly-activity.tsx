"use client";
import { recentXp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { Card, cn } from "@/components/ui";
import { CardHead, fmtNum } from "./bits";

/** Seven-day XP bar chart with the daily goal as a dashed line. Client-only: reads today's date. */
export function WeeklyActivity({ s }: { s: ProgressState }) {
  const days = recentXp(s.xpLog, 7);
  const goal = Math.max(1, s.prefs.dailyGoal || 100);
  const max = Math.max(goal, ...days.map((d) => d.xp)) * 1.15;
  const total = days.reduce((a, d) => a + d.xp, 0);
  const active = days.filter((d) => d.xp > 0).length;
  const goalDays = days.filter((d) => d.xp >= goal).length;

  return (
    <Card className="flex h-full flex-col p-6">
      <section aria-labelledby="week-title" className="flex h-full flex-col">
        <CardHead
          id="week-title"
          title="Last 7 days"
          sub={`${fmtNum(total)} XP · ${active} active day${active === 1 ? "" : "s"} · goal hit ${goalDays} time${goalDays === 1 ? "" : "s"}`}
        />
        <figure className="mt-6 flex flex-1 flex-col justify-end">
          <figcaption className="sr-only">XP earned on each of the last 7 days</figcaption>
          <div className="relative h-44">
            <div aria-hidden className="absolute inset-x-0 border-t-2 border-dashed border-fg/20" style={{ bottom: `${(goal / max) * 100}%` }} />
            <ul className="absolute inset-0 flex items-end gap-2 sm:gap-3">
              {days.map((d, i) => {
                const isToday = i === days.length - 1;
                const long = d.date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
                return (
                  <li key={d.key} className="flex h-full flex-1 items-end justify-center">
                    <span className="sr-only">
                      {isToday ? "Today, " : ""}
                      {long}: {fmtNum(d.xp)} XP
                    </span>
                    <div
                      aria-hidden
                      className={cn(
                        "relative w-full max-w-11 rounded-t-lg rounded-b-sm transition-[height] duration-500",
                        isToday ? "bg-brand ring-1 ring-inset ring-fg/15" : d.xp > 0 ? "bg-fg/75" : "bg-surface-2",
                      )}
                      style={{ height: d.xp > 0 ? `max(8px, ${(d.xp / max) * 100}%)` : 6 }}
                    >
                      {d.xp > 0 && <span className="absolute inset-x-0 bottom-full mb-1 text-center text-[11px] font-semibold tabular-nums text-muted">{fmtNum(d.xp)}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <div aria-hidden className="mt-2 flex gap-2 border-t border-line pt-2 sm:gap-3">
            {days.map((d, i) => {
              const isToday = i === days.length - 1;
              return (
                <span key={d.key} className="flex flex-1 justify-center">
                  <span className={cn("rounded-full px-1.5 py-0.5 text-xs font-medium", isToday ? "bg-brand font-semibold text-brand-ink" : "text-muted")}>
                    {isToday ? "Today" : d.date.toLocaleDateString("en-GB", { weekday: "short" })}
                  </span>
                </span>
              );
            })}
          </div>
          <div aria-hidden className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-fg/30" /> Daily goal ({fmtNum(goal)} XP)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-brand ring-1 ring-inset ring-fg/15" /> Today
            </span>
          </div>
        </figure>
      </section>
    </Card>
  );
}
