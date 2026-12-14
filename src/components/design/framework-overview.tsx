import { Card } from "@/components/ui";
import { TOTAL_MIN, stages } from "./framework";

/** Segmented bar: each stage's share of the 45 minutes, numbered to match the list. */
export function FrameworkBar() {
  return (
    <div aria-hidden>
      <div className="flex h-11 gap-1">
        {stages.map((s) => (
          <div
            key={s.name}
            title={`${s.name}: ${s.minutes} min`}
            style={{ flexGrow: s.minutes, flexBasis: 0 }}
            className="grid min-w-0 place-items-center rounded-lg bg-fg text-sm font-bold text-bg tabular-nums first:rounded-l-xl last:rounded-r-xl"
          >
            {s.i + 1}
          </div>
        ))}
      </div>
      <div className="mt-1.5 hidden gap-1 sm:flex">
        {stages.map((s) => (
          <div key={s.name} style={{ flexGrow: s.minutes, flexBasis: 0 }} className="min-w-0 truncate text-center text-xs text-muted tabular-nums">
            {s.minutes} min
          </div>
        ))}
      </div>
    </div>
  );
}

export function FrameworkOverview() {
  return (
    <Card className="p-5 sm:p-6 lg:p-8">
      <div className="mb-3 flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold">0 min</span>
        <span className="text-muted">{stages.length} stages</span>
        <span className="font-semibold">{TOTAL_MIN} min</span>
      </div>
      <FrameworkBar />
      <ol className="mt-6 grid gap-x-8 gap-y-1 md:grid-cols-2">
        {stages.map((s) => (
          <li key={s.name} className="flex gap-3 border-t border-line py-3.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-fg text-xs font-bold text-bg tabular-nums">{s.i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <h3 className="font-semibold leading-snug">{s.name}</h3>
                <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
                  {s.minutes} min
                  <span className="font-normal text-muted">
                    {" "}
                    · minute {s.start}–{s.end}
                  </span>
                </span>
              </div>
              <p className="mt-0.5 text-sm leading-relaxed text-muted">{s.hint}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
