import { CalendarDays, ExternalLink, GraduationCap } from "lucide-react";
import { programs } from "@/data/content";
import { Card, Pill, SectionTitle } from "@/components/ui";

const tierEyebrow = ["Free", "Low cost", "Premium"];

/** Free, low-cost and premium programs as three tier columns of rows. */
export function Programs() {
  return (
    <section id="programs" aria-labelledby="programs-title" className="scroll-mt-24">
      <SectionTitle
        icon={<GraduationCap size={20} aria-hidden className="text-muted" />}
        title={<span id="programs-title">Programs</span>}
        subtitle="Structured courses and cohorts that fit alongside the track, from free to premium."
      />
      <div className="grid items-start gap-4 xl:grid-cols-3">
        {programs.map((tier, ti) => (
          <Card key={tier.tier} className="flex flex-col">
            <div className="border-b border-line px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="eyebrow">{tierEyebrow[ti] ?? tier.tier}</div>
                {ti === 0 && <Pill tone="dark">Start here</Pill>}
              </div>
              <h3 className="mt-1 text-lg font-bold tracking-tight">{tier.tier}</h3>
              <p className="mt-0.5 text-sm text-muted">{tier.blurb}</p>
            </div>
            <ul className="divide-y divide-line">
              {tier.items.map((it) => (
                <li key={it.name} className="px-5 py-4">
                  <a href={it.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1.5 font-semibold underline-offset-4 hover:text-link hover:underline">
                    {it.name}
                    <ExternalLink size={14} aria-hidden className="mt-1 shrink-0 opacity-60" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  <div className="mt-0.5 text-[13px] text-muted">{it.by}</div>
                  <p className="mt-1.5 text-sm">{it.note}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <Pill tone={/^free$/i.test(it.price) ? "ok" : "neutral"}>{it.price}</Pill>
                    {it.dates && (
                      <Pill tone="outline">
                        <CalendarDays size={13} aria-hidden className="shrink-0" />
                        {it.dates}
                      </Pill>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </section>
  );
}
