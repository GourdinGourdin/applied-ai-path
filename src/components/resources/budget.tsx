import { Info } from "lucide-react";
import { budget } from "@/data/raw";
import { cn } from "@/components/ui";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const isOptional = (label: string) => /optional/i.test(label);

/** Rough one-year budget as horizontal bars. Items whose label says "optional" are drawn lighter. */
export function Budget() {
  const max = Math.max(...budget.map(([, v]) => v));
  const essentials = budget.filter(([l]) => !isOptional(l)).reduce((a, [, v]) => a + v, 0);
  const everything = budget.reduce((a, [, v]) => a + v, 0);

  return (
    <section id="budget" aria-labelledby="budget-title">
      <div className="mb-4">
        <h2 id="budget-title" className="text-xl font-bold tracking-tight">
          Budget
        </h2>
        <p className="mt-1 text-sm text-muted">A rough budget for a year of study. Lighter bars are optional.</p>
      </div>
      <div className="grid gap-6 rounded-2xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10">
        <ul className="space-y-4">
          {budget.map(([label, value]) => {
            const optional = isOptional(label);
            return (
              <li key={label}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className={cn("min-w-0", optional ? "text-muted" : "font-medium")}>{label}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{usd(value)}</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                  <div className={cn("h-full rounded-full", optional ? "bg-fg/25" : "bg-fg")} style={{ width: `max(${(value / max) * 100}%, 6px)` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col gap-4 border-t border-line pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-1">
            <div>
              <dt className="text-[13px] text-muted">Without optional items</dt>
              <dd className="mt-0.5 text-xl font-bold tracking-tight tabular-nums sm:text-2xl">About {usd(essentials)}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-muted">With everything</dt>
              <dd className="mt-0.5 text-xl font-bold tracking-tight tabular-nums sm:text-2xl">About {usd(everything)}</dd>
            </div>
          </dl>
          <p className="flex gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-[13px] text-muted lg:mt-auto">
            <Info size={15} aria-hidden className="mt-0.5 shrink-0" />
            Amounts are approximate, in US dollars. Check current prices before you buy.
          </p>
        </div>
      </div>
    </section>
  );
}
