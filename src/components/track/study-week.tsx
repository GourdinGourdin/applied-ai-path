"use client";
import { CalendarClock } from "lucide-react";
import { studyWeek } from "@/data/raw";
import { studyRules } from "@/data/content";
import { useProgress } from "@/lib/progress";
import { Card, SectionTitle, cn } from "@/components/ui";
import { useHydrated } from "./hooks";
import { Skel } from "./skeleton";

const half = (x: number) => Math.round(x * 2) / 2;
const sentence = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** The template week scaled to the learner's hours per week. */
export function StudyWeek() {
  const s = useProgress();
  const hydrated = useHydrated();
  const hpw = s.prefs.hpw;
  const days = studyWeek.map(([day, share, activity]) => ({ day, activity, hours: half(share * hpw) })).filter((d) => d.hours > 0);
  const max = Math.max(...days.map((d) => d.hours), 0.5);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-brand-ink" aria-hidden>
          <CalendarClock size={20} />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight">Your study week</h2>
          <p className="mt-0.5 text-sm text-muted">{hydrated ? `A sample week at ${hpw} h, rounded to the half hour.` : <Skel w={200} h={14} />}</p>
        </div>
      </div>
      {hydrated ? (
        <ul className="mt-5 space-y-3.5">
          {days.map((d) => {
            const project = /project/i.test(d.activity);
            return (
              <li key={d.day} className="grid grid-cols-[4.25rem_minmax(0,1fr)_3rem] items-start gap-3">
                <span className="pt-px text-sm font-semibold">{d.day}</span>
                <div className="min-w-0">
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                    <div className={cn("h-full rounded-full transition-[width] duration-500", project ? "bg-brand" : "bg-fg/70")} style={{ width: `${(d.hours / max) * 100}%` }} />
                  </div>
                  <div className="mt-1 text-[13px] text-muted">{sentence(d.activity)}</div>
                </div>
                <span className="text-right text-sm font-semibold tabular-nums">{d.hours} h</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-5 space-y-4" aria-hidden>
          {Array.from({ length: 7 }, (_, i) => (
            <Skel key={i} h={26} />
          ))}
        </div>
      )}
      <p className="mt-5 border-t border-line pt-4 text-[13px] text-muted">
        <span className="mr-1.5 inline-block size-2.5 rounded-full bg-brand align-middle" aria-hidden />
        Project blocks. Weekdays are short and steady; the long build happens at the weekend.
      </p>
    </Card>
  );
}

/** How to study, as numbered cards. Static content. */
export function StudyRules() {
  return (
    <section aria-labelledby="study-rules-title">
      <SectionTitle title={<span id="study-rules-title">How to study</span>} subtitle="The habits that turn study hours into skills you can show." />
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {studyRules.map((r, i) => (
          <li key={r.title}>
            <Card className="h-full p-5">
              <span className="grid size-9 place-items-center rounded-lg bg-fg text-sm font-bold text-bg tabular-nums" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-bold tracking-tight">{r.title}</h3>
              <p className="mt-1 text-sm text-muted">{r.text}</p>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
