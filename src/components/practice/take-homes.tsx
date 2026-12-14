import { CircleCheck, Timer } from "lucide-react";
import { Card } from "@/components/ui";
import { takeHomeChecks, takeHomes } from "@/data/content";

/** Practice take-home briefs with a timebox, plus what reviewers grade. */
export function TakeHomes() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-6">
      <ol className="grid gap-4 sm:grid-cols-2">
        {takeHomes.map((t, i) => (
          <li key={t.brief} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-muted">Take-home {i + 1}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-0.5 text-[13px] font-semibold">
                <Timer size={14} aria-hidden /> Timebox: {t.hours} hours
              </span>
            </div>
            <p className="mt-3 leading-relaxed">{t.brief}</p>
          </li>
        ))}
      </ol>
      <Card className="p-5 sm:p-6 xl:sticky xl:top-24">
        <h3 className="text-lg font-bold tracking-tight">What reviewers look for</h3>
        <p className="mt-1 text-sm text-muted">Check your submission against this list before you send it.</p>
        <ul className="mt-4 space-y-3">
          {takeHomeChecks.map((c) => (
            <li key={c} className="flex gap-3 text-[15px] leading-snug">
              <CircleCheck size={18} aria-hidden className="mt-0.5 shrink-0 text-ok" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
