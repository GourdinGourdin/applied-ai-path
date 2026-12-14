import { Clock } from "lucide-react";
import { Card, Pill } from "@/components/ui";
import { interviewLoop } from "@/data/content";

/** The typical interview loop as a numbered timeline: vertical below xl, one horizontal row from xl up. */
export function InterviewLoop() {
  const n = interviewLoop.length;
  return (
    <Card className="p-5 sm:p-6">
      {/* Columns follow the data; the template only applies once xl turns the list into a grid. */}
      <ol className="xl:grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {interviewLoop.map((step, i) => {
          const last = i === n - 1;
          return (
            <li key={step.name} className="flex gap-4 xl:block">
              <div className="flex flex-col items-center xl:flex-row">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-ink-fg tabular-nums dark:bg-surface-3 dark:text-fg">
                  <span className="sr-only">Round </span>
                  {i + 1}
                </span>
                {!last && <span aria-hidden className="mt-1 w-px flex-1 bg-line-strong xl:hidden" />}
                {!last && <span aria-hidden className="ml-2 hidden h-px flex-1 bg-line-strong xl:block" />}
              </div>
              <div className={last ? "min-w-0 flex-1 pt-1.5 xl:pt-0" : "min-w-0 flex-1 pt-1.5 pb-6 xl:pt-0 xl:pb-0"}>
                <div className="sm:grid sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-x-6 xl:mt-3 xl:block xl:pr-4">
                  <div>
                    <h3 className="font-bold leading-snug tracking-tight">{step.name}</h3>
                    <Pill className="mt-1.5">
                      <Clock size={13} aria-hidden /> {step.duration}
                    </Pill>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted sm:mt-0 xl:mt-2">{step.text}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
