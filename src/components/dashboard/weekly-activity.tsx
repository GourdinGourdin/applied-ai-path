"use client";
import { recentXp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { cn } from "@/components/ui";
import { RailCard, fmtNum, plural } from "./bits";

/** Seven small XP bars, today in accent. Client-only: reads today's date. */
export function WeeklyActivity({ s }: { s: ProgressState }) {
  const days = recentXp(s.xpLog, 7);
  const max = Math.max(1, ...days.map((d) => d.xp));
  const total = days.reduce((a, d) => a + d.xp, 0);
  const active = days.filter((d) => d.xp > 0).length;

  return (
    <RailCard id="week-title" title="Last 7 days" sub={`${fmtNum(total)} XP · ${plural(active, "active day")}`}>
      <figure className="mt-4">
        <figcaption className="sr-only">XP earned on each of the last 7 days</figcaption>
        <ul className="flex h-28 items-end gap-1.5">
          {days.map((d, i) => {
            const isToday = i === days.length - 1;
            const long = d.date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
            return (
              <li key={d.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="sr-only">
                  {isToday ? "Today, " : ""}
                  {long}: {fmtNum(d.xp)} XP
                </span>
                <span aria-hidden className={cn("text-[11px] font-semibold tabular-nums", isToday ? "text-fg" : "text-muted")}>
                  {d.xp > 0 ? fmtNum(d.xp) : ""}
                </span>
                <span
                  aria-hidden
                  className={cn("w-full max-w-7 rounded-t-[3px]", isToday ? "bg-accent" : "bg-surface-3")}
                  style={{ height: d.xp > 0 ? `max(6px, ${(d.xp / max) * 76}%)` : 3 }}
                />
              </li>
            );
          })}
        </ul>
        <div aria-hidden className="mt-1.5 flex gap-1.5 border-t border-line pt-1.5">
          {days.map((d, i) => {
            const isToday = i === days.length - 1;
            return (
              <span key={d.key} className={cn("min-w-0 flex-1 text-center text-[11px]", isToday ? "font-bold text-fg" : "font-medium text-muted")}>
                {d.date.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2)}
              </span>
            );
          })}
        </div>
      </figure>
    </RailCard>
  );
}
