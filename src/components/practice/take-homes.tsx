import { Check, Timer } from "lucide-react";
import { Card, Eyebrow, Pill } from "@/components/ui";
import { takeHomeChecks, takeHomes } from "@/data/content";

/** Practice take-home briefs with a timebox, plus what reviewers grade. */
export function TakeHomes() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-6">
      <ol className="grid gap-4 sm:grid-cols-2">
        {takeHomes.map((t, i) => (
          <li key={t.brief}>
            <Card className="flex h-full flex-col p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Eyebrow>Take-home {String(i + 1).padStart(2, "0")}</Eyebrow>
                <Pill>
                  <Timer size={13} aria-hidden /> {t.hours} h timebox
                </Pill>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed">{t.brief}</p>
            </Card>
          </li>
        ))}
      </ol>
      <div className="rounded-lg bg-surface-2 p-5 xl:sticky xl:top-24">
        <Eyebrow>Reviewer checklist</Eyebrow>
        <h3 className="mt-1 text-lg font-bold tracking-tight">What reviewers look for</h3>
        <p className="mt-1 text-sm text-muted">Check your submission against this list before you send it.</p>
        <ul className="mt-4 divide-y divide-line rounded-lg border border-line bg-surface">
          {takeHomeChecks.map((c) => (
            <li key={c} className="flex gap-3 px-4 py-3 text-[15px] leading-snug">
              <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ok-soft text-ok">
                <Check size={13} strokeWidth={3} />
              </span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
