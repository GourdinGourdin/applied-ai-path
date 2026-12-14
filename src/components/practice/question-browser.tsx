"use client";
import { ArrowRight, Check, ChevronRight, RotateCcw } from "lucide-react";
import { Button, Card, cn } from "@/components/ui";
import { allQuestions } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { StatusPill, categories, rateQuestion, statusOf } from "./shared";

const byCategory = categories.map((c) => ({ ...c, questions: allQuestions.filter((q) => q.category === c.name) }));

const markBtn = (on: boolean) =>
  cn(
    "inline-flex h-11 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-colors",
    on ? "border-fg bg-fg text-bg" : "border-line bg-surface hover:bg-surface-2",
  );

/** Every question by category, answers folded away. */
export function QuestionBrowser({ onPractice }: { onPractice: (category: string) => void }) {
  const s = useProgress();
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      {byCategory.map(({ name, questions }) => {
        const mastered = questions.filter((q) => s.practice[q.id] === "know").length;
        return (
          <Card key={name} className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-bold tracking-tight">{name}</h3>
                <p className="mt-0.5 text-sm text-muted tabular-nums">
                  {mastered} of {questions.length} mastered
                </p>
              </div>
              <Button variant="secondary" onClick={() => onPractice(name)} aria-label={`Practice ${name} as flashcards`}>
                Practice <ArrowRight size={16} aria-hidden />
              </Button>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
              <div className="h-full rounded-full bg-ok transition-[width] duration-500" style={{ width: `${(mastered / questions.length) * 100}%` }} />
            </div>
            <ul className="mt-2 divide-y divide-line">
              {questions.map((q) => {
                const st = statusOf(s.practice, q.id);
                return (
                  <li key={q.id}>
                    <details className="group">
                      <summary className="-mx-2 flex min-h-11 cursor-pointer list-none items-start gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
                        <ChevronRight size={18} aria-hidden className="mt-0.5 shrink-0 text-muted transition-transform group-open:rotate-90" />
                        <span className="min-w-0 flex-1">
                          <span className="block leading-snug font-medium">{q.q}</span>
                          <span className="mt-1.5 block sm:hidden">
                            <StatusPill status={st} />
                          </span>
                        </span>
                        <span className="hidden sm:block">
                          <StatusPill status={st} />
                        </span>
                      </summary>
                      <div className="pb-4 pl-[30px]">
                        <p className="text-[15px] leading-relaxed text-fg/85">{q.a}</p>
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
