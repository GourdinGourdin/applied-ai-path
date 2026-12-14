"use client";
import { CalendarClock, NotebookPen } from "lucide-react";
import { studyWeek } from "@/data/raw";
import { studyRules } from "@/data/content";
import { useProgress } from "@/lib/progress";
import { Card, SectionTitle, cn } from "@/components/ui";
import { useHydrated } from "./hooks";
import { Skel } from "./skeleton";

const half = (x: number) => Math.round(x * 2) / 2;
const sentence = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** The template week scaled to the learner's hours per week, as a compact bar table. */
export function StudyWeek() {
  const s = useProgress();
  const hydrated = useHydrated();
  const hpw = s.prefs.hpw;
  const days = studyWeek.map(([day, share, activity]) => ({ day, activity, hours: half(share * hpw) })).filter((d) => d.hours > 0);
  const max = Math.max(...days.map((d) => d.hours), 0.5);

  return (
    <Card>
      <div className="border-b border-line px-5 py-4">
        <div className="eyebrow">Sample week</div>
        <h2 className="mt-1 flex items-center gap-2 text-lg font-bold tracking-tight">
          <CalendarClock size={18} aria-hidden className="text-muted" /> Your study week
        </h2>
        <p className="mt-0.5 text-[13px] text-muted">{hydrated ? `${hpw} h a week, rounded to the half hour.` : <Skel w={180} h={13} />}</p>
      </div>
      {hydrated ? (
        <table className="w-full text-sm">
          <caption className="sr-only">Study hours per day at {hpw} hours a week</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Activity</th>
              <th scope="col">Hours</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {days.map((d) => {
              const project = /project/i.test(d.activity);
              return (
                <tr key={d.day}>
                  <th scope="row" className="w-16 py-2.5 pl-5 text-left align-top font-semibold whitespace-nowrap">
                    {d.day}
                  </th>
                  <td className="py-2.5 pr-2 pl-2 align-top">
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                      <div className={cn("h-full rounded-full", project ? "bg-fg" : "bg-muted")} style={{ width: `${(d.hours / max) * 100}%` }} />
                    </div>
                    <div className="mt-1 text-[13px] text-muted">{sentence(d.activity)}</div>
                  </td>
                  <td className="w-14 py-2.5 pr-5 text-right align-top font-semibold tabular-nums">{d.hours} h</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="space-y-3 p-5" aria-hidden>
          {Array.from({ length: 7 }, (_, i) => (
            <Skel key={i} h={24} />
          ))}
        </div>
      )}
      <p className="flex items-center gap-2 border-t border-line px-5 py-3 text-[13px] text-muted">
        <span aria-hidden className="h-1.5 w-4 shrink-0 rounded-full bg-fg" />
        Project blocks. Weekdays stay short; the long build is at the weekend.
      </p>
    </Card>
  );
}

/** How to study, as a numbered list with dividers. Static content. */
export function StudyRules() {
  return (
    <section aria-labelledby="study-rules-title">
      <SectionTitle
        icon={<NotebookPen size={20} aria-hidden className="text-muted" />}
        title={<span id="study-rules-title">How to study</span>}
        subtitle="The habits that turn study hours into skills you can show."
      />
      <Card>
        <ol className="divide-y divide-line">
          {studyRules.map((r, i) => (
            <li key={r.title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 px-5 py-4 md:grid-cols-[2.5rem_16rem_minmax(0,1fr)] md:gap-x-6">
              <span className="text-sm font-bold text-muted tabular-nums" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-bold tracking-tight">{r.title}</h3>
              <p className="col-start-2 mt-0.5 text-[15px] text-muted md:col-start-3 md:mt-0">{r.text}</p>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
}
