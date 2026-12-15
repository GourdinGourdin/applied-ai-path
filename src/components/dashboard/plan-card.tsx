"use client";
import { CalendarDays, Clock, GraduationCap } from "lucide-react";
import { courseProgress, fmtDate, planCourses, timeline } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { ProgressBar, TextLink } from "@/components/ui";
import { RailCard, fmtNum } from "./bits";

/** Projected finish date and pace from the learner's plan settings. */
export function PlanCard({ s }: { s: ProgressState }) {
  const plan = timeline(s.prefs, undefined, s);
  const list = planCourses(s.prefs).map((c) => courseProgress(c, s));
  const finished = list.filter((p) => p.finished).length;
  const done = list.reduce((a, p) => a + p.done, 0);
  const total = list.reduce((a, p) => a + p.total, 0);
  const pct = total ? done / total : 0;

  const rows = [
    { icon: CalendarDays, label: "Projected finish", value: finished === list.length ? "Track complete" : fmtDate(plan.end) },
    { icon: Clock, label: "Pace", value: `${s.prefs.hpw} h a week · ${fmtNum(Math.round(plan.remainingHours))} h of ${fmtNum(Math.round(plan.totalHours))} h left` },
    { icon: GraduationCap, label: "Courses completed", value: `${finished} of ${list.length}` },
  ];

  return (
    <RailCard
      id="plan-title"
      title="Your plan"
      action={
        <TextLink href="/track#timeline" className="min-h-10 text-sm">
          See timeline <span aria-hidden>›</span>
        </TextLink>
      }
    >
      <dl className="mt-3 divide-y divide-line">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-3 py-2.5">
            <dt className="flex shrink-0 items-center gap-3 text-sm text-muted">
              <r.icon size={16} className="shrink-0" aria-hidden />
              {r.label}
            </dt>
            <dd className="ml-auto text-right text-sm font-semibold tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-2 flex items-center gap-3">
        <ProgressBar value={pct} height={6} className="flex-1" />
        <span className="text-[13px] font-semibold tabular-nums">{Math.round(pct * 100)}%</span>
      </div>
      <p className="mt-1 text-xs text-muted">
        Track completion · {fmtNum(done)} of {fmtNum(total)} items
      </p>
    </RailCard>
  );
}
