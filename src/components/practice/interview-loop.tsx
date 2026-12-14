import { Clock } from "lucide-react";
import { Card, cn } from "@/components/ui";
import { interviewLoop } from "@/data/content";

/** The typical interview loop as a stepper: vertical on phones, wrapping rows of 2 or 3 on wider screens. */
export function InterviewLoop() {
  const n = interviewLoop.length;
  return (
    <Card className="p-5 sm:p-6 lg:p-8">
      <ol className="grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3">
        {interviewLoop.map((step, i) => {
          const last = i === n - 1;
          return (
            <li key={step.name} className="flex gap-4 sm:block">
              <div className="flex flex-col items-center sm:flex-row">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-fg text-sm font-bold text-bg tabular-nums">{i + 1}</span>
                {!last && <span aria-hidden className="mt-2 w-0.5 flex-1 rounded-full bg-line sm:hidden" />}
                <span
                  aria-hidden
                  className={cn(
                    "ml-3 hidden h-0.5 flex-1 rounded-full bg-line sm:block",
                    (i % 2 === 1 || last) && "sm:max-lg:hidden",
                    (i % 3 === 2 || last) && "lg:hidden",
                  )}
                />
              </div>
              <div className={cn("min-w-0 pt-2 sm:mt-4 sm:pt-0", last ? "pb-0" : "pb-8 sm:pb-0")}>
                <h3 className="font-bold leading-snug">{step.name}</h3>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-muted">
                  <Clock size={14} aria-hidden /> {step.duration}
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-fg/85">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
