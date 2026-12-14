import { Info, Wallet } from "lucide-react";
import { courses } from "@/data/courses";
import { budget } from "@/data/raw";
import { TRACKS, inTrack } from "@/lib/curriculum";
import { Card, SectionTitle, cn } from "@/components/ui";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const isOptional = (label: string) => /optional/i.test(label);
const sprintAllFree = courses.every((c) => c.res.every((r, i) => r.k === "Free" || !inTrack(c, "resource", i, "sprint") || (!c.sprint && r.c !== 1)));

/** Rough one-year budget as horizontal bars. Items whose label says "optional" are drawn lighter. */
export function Budget() {
  const max = Math.max(...budget.map(([, v]) => v));
  const essentials = budget.filter(([l]) => !isOptional(l)).reduce((a, [, v]) => a + v, 0);
  const everything = budget.reduce((a, [, v]) => a + v, 0);

  return (
    <section id="budget" aria-labelledby="budget-title" className="scroll-mt-24">
      <SectionTitle
        icon={<Wallet size={20} aria-hidden className="text-muted" />}
        title={<span id="budget-title">Budget</span>}
        subtitle={`A rough budget for a year on the ${TRACKS.full.name.toLowerCase()}. Lighter bars are optional.${
          sprintAllFree ? ` Every resource on the ${TRACKS.sprint.name} is free, so there you mostly pay for API credits.` : ""
        }`}
      />
      <Card className="grid lg:grid-cols-[minmax(0,1fr)_16rem]">
        <ul className="divide-y divide-line">
          {budget.map(([label, value]) => {
            const optional = isOptional(label);
            return (
              <li key={label} className="grid grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-x-4 gap-y-1.5 px-5 py-3 sm:grid-cols-[16rem_minmax(0,1fr)_4.5rem]">
                <span className={cn("min-w-0 text-sm", optional ? "text-muted" : "font-semibold")}>{label}</span>
                <div className="col-span-2 row-start-2 h-2 overflow-hidden rounded-full bg-surface-2 sm:col-span-1 sm:row-start-1 sm:col-start-2" aria-hidden>
                  <div className={cn("h-full rounded-full", optional ? "bg-ink-3/45 dark:bg-muted/70" : "bg-ink dark:bg-fg")} style={{ width: `max(${(value / max) * 100}%, 6px)` }} />
                </div>
                <span className="text-right text-sm font-semibold tabular-nums sm:col-start-3 sm:row-start-1">{usd(value)}</span>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col gap-4 border-t border-line p-5 lg:border-t-0 lg:border-l">
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-1">
            <div>
              <dt className="eyebrow">Essentials only</dt>
              <dd className="mt-1 text-xl font-bold tracking-tight tabular-nums">About {usd(essentials)}</dd>
            </div>
            <div>
              <dt className="eyebrow">With everything</dt>
              <dd className="mt-1 text-xl font-bold tracking-tight tabular-nums">About {usd(everything)}</dd>
            </div>
          </dl>
          <p className="flex gap-2 rounded-md bg-surface-2 px-3 py-2.5 text-[13px] text-muted lg:mt-auto">
            <Info size={15} aria-hidden className="mt-0.5 shrink-0" />
            Amounts are approximate, in US dollars. Check current prices before you buy.
          </p>
        </div>
      </Card>
    </section>
  );
}
