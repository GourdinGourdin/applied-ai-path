"use client";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { courseProgress, currentCourse, fmtDate, fmtMonth, parseDay, timeline, todayKey } from "@/lib/curriculum";
import { useProgress, type ProgressState } from "@/lib/progress";
import { Card, cn } from "@/components/ui";
import { useHydrated } from "./hooks";
import { courseStatus, statusLabel } from "./plan";
import { Skel } from "./skeleton";

/** First day of every month inside [start, end]. */
function monthTicks(start: Date, end: Date) {
  const out: Date[] = [];
  let m = new Date(start.getFullYear(), start.getMonth() + (start.getDate() === 1 ? 0 : 1), 1);
  while (m.getTime() <= end.getTime()) {
    out.push(m);
    m = new Date(m.getFullYear(), m.getMonth() + 1, 1);
  }
  return out;
}

/** Visibility classes so month labels thin out on narrow screens: roughly 3 / 5 / 7 / 10 labels per breakpoint. */
function tickVisibility(i: number, n: number) {
  const show = (max: number) => i % Math.max(1, Math.ceil(n / max)) === 0;
  return cn(show(3) ? "block" : "hidden", show(5) ? "sm:block" : "sm:hidden", show(7) ? "lg:block" : "lg:hidden", show(10) ? "xl:block" : "xl:hidden");
}

/** Keep labels inside the chart: left-align near the start, right-align near the end, centre otherwise. */
const anchor = (p: number) => (p < 0.15 ? "translate-x-0" : p > 0.85 ? "-translate-x-full" : "-translate-x-1/2");
/** For wider labels: hang off whichever side of the line has more room. */
const anchorWide = (p: number) => (p > 0.5 ? "-translate-x-full" : "translate-x-0");
const pct = (x: number) => `${x * 100}%`;

/** Gantt chart of the learner's plan. */
export function TrackTimeline() {
  const s = useProgress();
  const hydrated = useHydrated();
  const tl = hydrated ? timeline(s.prefs) : null;
  return (
    <Card className="p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight">Your timeline</h2>
          <p className="mt-1 text-sm text-muted">
            {tl ? (
              <>
                {fmtDate(tl.start)} to {fmtDate(tl.end)} at {s.prefs.hpw} h a week
              </>
            ) : (
              <Skel w={240} h={14} />
            )}
          </p>
        </div>
        <a href="#pace" className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-3.5 text-sm font-semibold hover:bg-surface-2">
          <SlidersHorizontal size={15} aria-hidden /> Change pace
        </a>
      </div>
      {hydrated ? <Gantt s={s} /> : <GanttSkeleton />}
    </Card>
  );
}

function GanttSkeleton() {
  return (
    <div aria-hidden className="space-y-3">
      <Skel h={18} />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skel w={88} h={14} />
          <Skel w={`${20 + ((i * 37) % 50)}%`} h={22} className="rounded-md" />
        </div>
      ))}
    </div>
  );
}

function Gantt({ s }: { s: ProgressState }) {
  const tl = timeline(s.prefs);
  const cur = currentCourse(s);
  const total = Math.max(1, tl.totalHours);
  const t0 = tl.start.getTime();
  const span = Math.max(1, tl.end.getTime() - t0);
  const pos = (d: Date) => (d.getTime() - t0) / span;

  const today = parseDay(todayKey());
  const todayPos = pos(today);
  const showToday = todayPos >= 0 && todayPos <= 1;
  const applyRow = tl.rows.find((r) => r.course.id === "p9");
  const applyPos = applyRow ? applyRow.startHour / total : null;
  const ticks = monthTicks(tl.start, tl.end).map((d) => ({ d, p: pos(d) }));

  const rows = tl.rows.map((r) => {
    const status = courseStatus(r.course, s, cur);
    const prog = courseProgress(r.course, s);
    const left = r.startHour / total;
    const width = r.hours / total;
    const endFrac = left + width;
    const side: "right" | "left" | "inside" = 1 - endFrac >= 0.25 ? "right" : left >= 0.25 ? "left" : "inside";
    return { ...r, status, prog, left, width, endFrac, side, isCurrent: cur?.id === r.course.id };
  });

  return (
    <>
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex min-w-[18rem]">
          {/* Course names */}
          <div className="w-24 shrink-0 pr-3 sm:w-44 lg:w-48">
            <div className="h-7" />
            {showToday && <div className="h-7" />}
            <ol>
              {rows.map((r) => (
                <li key={r.course.id} className="h-11">
                  <Link href={`/courses/${r.course.slug}`} className="flex h-11 items-center rounded-md hover:underline">
                    <span className={cn("line-clamp-2 text-[13px] leading-tight font-medium sm:text-sm", r.isCurrent && "font-bold")}>{r.course.s}</span>
                  </Link>
                  <span className="sr-only">
                    , {fmtDate(r.start)} to {fmtDate(r.end)}, {r.hours} hours, {statusLabel[r.status]}
                  </span>
                </li>
              ))}
            </ol>
            <div className="h-8" />
          </div>

          {/* Chart */}
          <div className="relative min-w-0 flex-1" aria-hidden>
            <div className="relative h-7 border-b border-line">
              {ticks.map((t, i) => (
                <span key={t.d.getTime()} className={cn("absolute top-0.5 text-xs whitespace-nowrap text-muted", anchor(t.p), tickVisibility(i, ticks.length))} style={{ left: pct(t.p) }}>
                  {fmtMonth(t.d)}
                </span>
              ))}
            </div>
            {showToday && (
              <div className="relative h-7">
                <span className={cn("absolute top-1.5 rounded-full bg-fg px-2 py-0.5 text-[11px] font-bold whitespace-nowrap text-bg", anchor(todayPos))} style={{ left: pct(todayPos) }}>
                  Today
                </span>
              </div>
            )}

            <div className="relative">
              {ticks.map((t, i) => (
                <span key={t.d.getTime()} className={cn("absolute inset-y-0 w-px bg-line", tickVisibility(i, ticks.length))} style={{ left: pct(t.p) }} />
              ))}
              <ol>
                {rows.map((r) => (
                  <li key={r.course.id} className="relative h-11">
                    <div
                      title={`${r.course.t}: ${fmtDate(r.start)} to ${fmtDate(r.end)}, ${r.hours} h`}
                      className={cn(
                        "absolute top-1/2 h-6 -translate-y-1/2 overflow-hidden rounded-md",
                        r.status === "completed" ? "bg-ok" : r.isCurrent ? "bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_35%,transparent)]" : "bg-fg/15",
                      )}
                      style={{ left: pct(r.left), width: `max(${pct(r.width)}, 6px)` }}
                    >
                      {r.status !== "completed" && r.prog.pct > 0 && (
                        <div className={cn("h-full", r.isCurrent ? "bg-black/25" : "bg-fg/35")} style={{ width: pct(r.prog.pct) }} />
                      )}
                    </div>
                    <span
                      className={cn(
                        "absolute top-1/2 -translate-y-1/2 text-xs font-semibold whitespace-nowrap tabular-nums",
                        r.side === "inside" ? (r.status === "completed" ? "text-white" : r.isCurrent ? "text-brand-ink" : "text-fg") : "text-muted",
                      )}
                      style={
                        r.side === "right"
                          ? { left: `calc(${pct(r.endFrac)} + 6px)` }
                          : r.side === "left"
                            ? { right: `calc(${pct(1 - r.left)} + 6px)` }
                            : { left: `calc(${pct(r.left)} + 8px)` }
                      }
                    >
                      {r.hours} h
                    </span>
                  </li>
                ))}
              </ol>
              {applyPos !== null && <span className="pointer-events-none absolute inset-y-0 border-l-2 border-dashed border-fg/50" style={{ left: pct(applyPos) }} />}
              {showToday && <span className="pointer-events-none absolute -top-1 bottom-0 w-0.5 -translate-x-1/2 bg-fg" style={{ left: pct(todayPos) }} />}
            </div>

            <div className="relative h-8 border-t border-line">
              {applyPos !== null && (
                <span
                  className={cn("absolute top-1.5 rounded-full border border-dashed border-fg/50 bg-surface px-2 py-0.5 text-[11px] font-bold whitespace-nowrap", anchorWide(applyPos))}
                  style={{ left: pct(applyPos) }}
                >
                  Start applying
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted" aria-label="Legend">
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm bg-ok" /> Completed
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm bg-brand" /> Current course
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm bg-fg/15" /> Planned
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="relative size-3 overflow-hidden rounded-sm bg-fg/15">
            <span className="absolute inset-y-0 left-0 w-1/2 bg-fg/35" />
          </span>
          Progress so far
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="h-3.5 w-0.5 bg-fg" /> Today
        </li>
        {applyRow && (
          <li className="inline-flex items-center gap-2">
            <span aria-hidden className="h-3.5 border-l-2 border-dashed border-fg/50" /> Start applying, {fmtDate(applyRow.start)}
          </li>
        )}
      </ul>

      {(todayPos < 0 || todayPos > 1 || s.prefs.fast) && (
        <div className="mt-4 space-y-1 rounded-xl bg-surface-2 px-4 py-3 text-sm">
          {todayPos < 0 && <p>Your plan starts on {fmtDate(tl.start)}, so there is no today line yet.</p>}
          {todayPos > 1 && <p>Your planned finish date has passed. Move the start date or add hours a week to re-plan.</p>}
          {s.prefs.fast && <p>Fine-tuning is postponed and left out of this timeline. Turn off fast track to add it back.</p>}
        </div>
      )}
    </>
  );
}
