"use client";
import { ArrowRight, Check, ChevronRight, RotateCcw } from "lucide-react";
import { Button, Card, Eyebrow, ProgressBar, cn } from "@/components/ui";
import { allQuestions } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { StatusPill, categories, rateQuestion, statusOf } from "./shared";

const byCategory = categories.map((c) => ({ ...c, questions: allQuestions.filter((q) => q.category === c.name) }));

const markBtn = (on: boolean) =>
  cn(
    "inline-flex h-10 items-center gap-1.5 rounded-md border px-3 text-sm font-semibold transition-colors",
    on ? "border-ink bg-ink text-ink-fg" : "border-line bg-surface hover:border-line-strong hover:bg-surface-2",
  );

/** Every question by category as a table-like list, answers folded away. */
export function QuestionBrowser({ onPractice }: { onPractice: (category: string) => void }) {
  const s = useProgress();
  return (
    <div className="space-y-4">
      {byCategory.map(({ name, questions }, ci) => {
        const mastered = questions.filter((q) => s.practice[q.id] === "know").length;
        const value = questions.length ? mastered / questions.length : 0;
        return (
          <Card key={name} className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
              <div className="min-w-0">
                <Eyebrow>Category {String(ci + 1).padStart(2, "0")}</Eyebrow>
                <h3 className="mt-0.5 text-lg font-bold tracking-tight">{name}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex w-40 items-center gap-2 text-sm text-muted tabular-nums">
                  <ProgressBar value={value} height={6} className="flex-1" color={value >= 1 ? "var(--ok)" : undefined} />
                  <span className="shrink-0">
                    {mastered}/{questions.length}
                  </span>
                </div>
                <Button variant="secondary" size="sm" className="h-10" onClick={() => onPractice(name)} aria-label={`Practice ${name} as flashcards`}>
                  Practice <ArrowRight size={16} aria-hidden />
                </Button>
              </div>
            </div>
            <div className="hidden grid-cols-[2.5rem_minmax(0,1fr)_7rem_1.5rem] gap-3 border-y border-line bg-surface-2 px-5 py-2 sm:grid" aria-hidden>
              <span className="eyebrow">#</span>
              <span className="eyebrow">Question</span>
              <span className="eyebrow">Status</span>
              <span />
            </div>
            <ul className="divide-y divide-line border-t border-line sm:border-t-0">
              {questions.map((q, qi) => {
                const st = statusOf(s.practice, q.id);
                return (
                  <li key={q.id}>
                    <details className="group">
                      <summary className="flex min-h-12 cursor-pointer list-none items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-2 sm:grid sm:grid-cols-[2.5rem_minmax(0,1fr)_7rem_1.5rem] sm:items-center sm:px-5 [&::-webkit-details-marker]:hidden">
                        <span className="hidden font-mono text-[13px] text-muted tabular-nums sm:block">{String(qi + 1).padStart(2, "0")}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] leading-snug font-medium">{q.q}</span>
                          <span className="mt-1.5 block sm:hidden">
                            <StatusPill status={st} />
                          </span>
                        </span>
                        <span className="hidden sm:block">
                          <StatusPill status={st} />
                        </span>
                        <ChevronRight size={18} aria-hidden className="mt-0.5 shrink-0 text-muted transition-transform group-open:rotate-90 sm:mt-0" />
                      </summary>
                      <div className="border-t border-line bg-surface-2 px-4 py-4 sm:pr-5 sm:pl-[4.5rem]">
                        <Eyebrow>Model answer</Eyebrow>
                        <p className="mt-1.5 text-[15px] leading-relaxed">{q.a}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" aria-pressed={st === "know"} onClick={() => rateQuestion(q.id, "know")} className={markBtn(st === "know")}>
                            <Check size={15} aria-hidden /> I knew it
                          </button>
                          <button type="button" aria-pressed={st === "review"} onClick={() => rateQuestion(q.id, "review")} className={markBtn(st === "review")}>
                            <RotateCcw size={15} aria-hidden /> Review again
                          </button>
                        </div>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
