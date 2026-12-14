import { BookOpen, CalendarDays, ExternalLink, Users, Wallet } from "lucide-react";
import { programs } from "@/data/content";
import { SectionTitle, cn } from "@/components/ui";

const tierIcons = [BookOpen, Wallet, Users];

/** Free, low-cost and premium programs as three tier cards. */
export function Programs() {
  return (
    <section id="programs" aria-labelledby="programs-title">
      <SectionTitle title={<span id="programs-title">Programs</span>} subtitle="Structured courses and cohorts that fit alongside the track, from free to premium." />
      <div className="grid gap-5 xl:grid-cols-3">
        {programs.map((tier, ti) => {
          const Icon = tierIcons[ti] ?? BookOpen;
          return (
            <article key={tier.tier} className={cn("flex flex-col rounded-2xl border bg-surface p-5 sm:p-6", ti === 0 ? "border-fg/30" : "border-line")}>
              <div className="flex items-center gap-3">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", ti === 0 ? "bg-brand text-brand-ink" : "bg-surface-2")} aria-hidden>
                  <Icon size={19} />
                </span>
                <h3 className="text-lg font-bold tracking-tight">{tier.tier}</h3>
                {ti === 0 && <span className="ml-auto rounded-full bg-fg px-2.5 py-0.5 text-xs font-semibold text-bg">Start here</span>}
              </div>
              <p className="mt-2 text-sm text-muted">{tier.blurb}</p>
              <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-1">
                {tier.items.map((it) => (
                  <li key={it.name} className="flex flex-col rounded-xl border border-line p-4">
                    <a href={it.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-1.5 self-start font-semibold underline-offset-4 hover:underline">
                      {it.name}
                      <ExternalLink size={14} aria-hidden className="mt-1 shrink-0 opacity-60" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                    <div className="mt-0.5 text-[13px] text-muted">{it.by}</div>
                    <p className="mt-2 text-sm">{it.note}</p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-[13px] font-semibold", /^free$/i.test(it.price) ? "bg-ok/15 text-ok" : "bg-surface-2 text-fg")}>{it.price}</span>
                      {it.dates && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-[13px] font-medium text-muted">
                          <CalendarDays size={13} aria-hidden className="shrink-0" />
                          {it.dates}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
