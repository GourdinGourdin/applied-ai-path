"use client";
import Link from "next/link";
import { CalendarRange, SlidersHorizontal } from "lucide-react";
import { courseNumber } from "@/data/courses";
import { courseProgress, currentCourse, fmtDate, fmtMonth, parseDay, slipLabel, timeline, todayKey } from "@/lib/curriculum";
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

/** Visibility classes so month labels thin out on narrower charts: roughly 5 / 7 / 10 labels per breakpoint. */
function tickVisibility(i: number, n: number) {
  const show = (max: number) => i % Math.max(1, Math.ceil(n / max)) === 0;
  return cn(show(5) ? "block" : "hidden", show(7) ? "lg:block" : "lg:hidden", show(10) ? "xl:block" : "xl:hidden");
}

/** Keep labels inside the chart: left-align near the start, right-align near the end, centre otherwise. */
const anchor = (p: number) => (p < 0.15 ? "translate-x-0" : p > 0.85 ? "-translate-x-full" : "-translate-x-1/2");
/** For wider labels: hang off whichever side of the line has more room. */
const anchorWide = (p: number) => (p > 0.5 ? "-translate-x-full" : "translate-x-0");
const pct = (x: number) => `${x * 100}%`;
const nn = (n: number) => String(n).padStart(2, "0");

/** Gantt chart of the learner's plan. Neutral bars; the accent marks only the current course. */
export function TrackTimeline() {
  const s = useProgress();
  const hydrated = useHydrated();
  const tl = hydrated ? timeline(s.prefs, undefined, s) : null;
  return (
    <Card id="timeline" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <div className="eyebrow">Schedule</div>
          <h2 className="mt-1 flex items-center gap-2 text-lg font-bold tracking-tight">
            <CalendarRange size={18} aria-hidden className="text-muted" /> Your timeline
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            {tl ? (
              <>
                {fmtDate(tl.from)} to {fmtDate(tl.end)} at {s.prefs.hpw} h a week{tl.complete ? "" : ", planned from today"}
              </>
            ) : (
              <Skel w={240} h={14} />
            )}
          </p>
        </div>
        <a href="#pace" className="inline-flex h-10 items-center gap-2 rounded-md border border-line-strong px-3.5 text-sm font-semibold hover:bg-surface-2">
          <SlidersHorizontal size={15} aria-hidden /> Change pace
        </a>
      </div>
      <div className="p-4 sm:p-6">{hydrated ? <Gantt s={s} /> : <GanttSkeleton />}</div>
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
          <Skel w={`${20 + ((i * 37) % 50)}%`} h={18} />
        </div>
      ))}
    </div>
  );
}

function Gantt({ s }: { s: ProgressState }) {
  const tl = timeline(s.prefs, undefined, s);
  const cur = currentCourse(s);
  const today = parseDay(todayKey());
  // Bars sit on real dates: done work where it happened, the rest planned from today.
  const t0 = tl.from.getTime();
  const tEnd = Math.max(tl.end.getTime(), today.getTime());
  const span = Math.max(1, tEnd - t0);
  const pos = (d: Date) => (d.getTime() - t0) / span;

  const todayPos = pos(today);
  const showToday = todayPos >= 0 && todayPos <= 1;
  const applyRow = tl.rows.find((r) => r.course.id === "p9");
  const applyPos = applyRow ? pos(applyRow.start) : null;
  const ticks = monthTicks(tl.from, new Date(tEnd)).map((d) => ({ d, p: pos(d) }));
  const slip = slipLabel(tl.slipDays);

  const rows = tl.rows.map((r) => {
    const status = courseStatus(r.course, s, cur);
    const prog = courseProgress(r.course, s);
    const left = pos(r.start);
    const width = Math.max(0, pos(r.end) - left);
    const endFrac = left + width;
    const side: "right" | "left" = 1 - endFrac >= 0.2 || left < 0.2 ? "right" : "left";
    return { ...r, status, prog, left, width, endFrac, side, isCurrent: cur?.id === r.course.id };
  });

  return (
    <>
      {/* Narrow screens scroll the chart sideways inside the card; the course names stay pinned on the left. */}
      <div className="-mx-4 overflow-x-auto pb-1 sm:mx-0">
        <div className="flex min-w-[36rem] pr-4 sm:min-w-[34rem] sm:pr-0">
          {/* Course names, with the course colour as a 3px mark */}
          <div className="sticky left-0 z-10 w-44 shrink-0 bg-surface pr-3 pl-4 sm:w-40 sm:pl-0 lg:w-48">
            <div className="h-7" />
            {showToday && <div className="h-7" />}
            <ol>
              {rows.map((r) => (
                <li key={r.course.id} className="h-10">
                  <Link href={`/courses/${r.course.slug}`} className="group flex h-10 items-center gap-2 rounded-md focus-visible:-outline-offset-2!">
                    <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full" style={{ background: r.course.color }} />
                    <span className="w-5 shrink-0 text-xs font-semibold text-muted tabular-nums">{nn(courseNumber(r.course))}</span>
                    <span className={cn("truncate text-[13px] font-medium group-hover:underline sm:text-sm", r.isCurrent && "font-bold")}>{r.course.s}</span>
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
                <span key={t.d.getTime()} className={cn("absolute top-1 text-xs whitespace-nowrap text-muted", anchor(t.p), tickVisibility(i, ticks.length))} style={{ left: pct(t.p) }}>
                  {fmtMonth(t.d)}
                </span>
              ))}
            </div>
            {showToday && (
              <div className="relative h-7">
                <span className={cn("absolute top-1.5 rounded-md bg-fg px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-bg", anchor(todayPos))} style={{ left: pct(todayPos) }}>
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
                  <li key={r.course.id} className="relative h-10">
                    <div
                      title={`${r.course.t}: ${fmtDate(r.start)} to ${fmtDate(r.end)}, ${r.hours} h`}
                      className={cn(
                        "absolute top-1/2 h-5 -translate-y-1/2 overflow-hidden rounded-sm",
                        r.status === "completed" ? "bg-ok" : r.isCurrent ? "border border-accent bg-accent-soft" : "bg-surface-3",
                      )}
                      style={{ left: pct(r.left), width: `max(${pct(r.width)}, 6px)` }}
                    >
                      {r.status !== "completed" && r.prog.pct > 0 && (
                        <div className={cn("h-full", r.isCurrent ? "bg-accent" : "bg-line-strong")} style={{ width: pct(r.prog.pct) }} />
                      )}
                    </div>
                    <span
                      className="absolute top-1/2 -translate-y-1/2 text-xs font-semibold whitespace-nowrap text-muted tabular-nums"
                      style={r.side === "right" ? { left: `calc(${pct(r.endFrac)} + 6px)` } : { right: `calc(${pct(1 - r.left)} + 6px)` }}
                    >
                      {r.hours} h
                    </span>
                  </li>
                ))}
              </ol>
              {applyPos !== null && <span className="pointer-events-none absolute inset-y-0 border-l-2 border-dashed border-accent-text" style={{ left: pct(applyPos) }} />}
              {showToday && <span className="pointer-events-none absolute -top-1 bottom-0 w-0.5 -translate-x-1/2 bg-fg" style={{ left: pct(todayPos) }} />}
            </div>

            <div className="relative h-8 border-t border-line">
              {applyPos !== null && (
                <span
                  className={cn(
                    "absolute top-1.5 rounded-md border border-dashed border-accent-text bg-surface px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-accent-text",
                    anchorWide(applyPos),
                  )}
                  style={{ left: pct(applyPos) }}
                >
                  Start applying
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-[13px] text-muted" aria-label="Legend">
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="h-3 w-5 rounded-sm bg-ok" /> Completed
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="relative h-3 w-5 overflow-hidden rounded-sm border border-accent bg-accent-soft">
            <span className="absolute inset-y-0 left-0 w-1/2 bg-accent" />
          </span>
          Current course
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="relative h-3 w-5 overflow-hidden rounded-sm bg-surface-3">
            <span className="absolute inset-y-0 left-0 w-1/3 bg-line-strong" />
          </span>
          Planned, with progress so far
        </li>
        {showToday && (
          <li className="inline-flex items-center gap-2">
            <span aria-hidden className="h-3.5 w-0.5 bg-fg" /> Today
          </li>
        )}
        {applyRow && (
          <li className="inline-flex items-center gap-2">
            <span aria-hidden className="h-3.5 border-l-2 border-dashed border-accent-text" /> Start applying, {fmtDate(applyRow.start)}
          </li>
        )}
      </ul>

      {(todayPos < 0 || slip || s.prefs.fast) && (
        <div className="mt-4 space-y-1 rounded-md border border-line bg-surface-2 px-4 py-3 text-sm">
          {todayPos < 0 && <p>Your plan starts on {fmtDate(tl.start)}, so there is no today line yet.</p>}
          {slip && (
            <p>
              You&apos;re {slip} (finish {fmtDate(tl.plannedEnd)}). {tl.slipDays > 0 ? "Add hours a week to catch up, or keep going at your own pace." : "Nice work."}
            </p>
          )}
          {s.prefs.fast && <p>Fine-tuning is postponed and left out of this timeline. Turn off fast track to add it back.</p>}
        </div>
      )}
    </>
  );
}
