"use client";
import { useId, useRef, useState } from "react";
import { ArrowRight, Check, ChevronRight, RotateCcw, Search, SearchX, X } from "lucide-react";
import { Button, Card, Eyebrow, ProgressBar, cn } from "@/components/ui";
import { allQuestions } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { StatusPill, categories, rateQuestion, statusOf } from "./shared";

const byCategory = categories.map((c, ci) => ({
  ...c,
  ci,
  questions: allQuestions
    .filter((q) => q.category === c.name)
    .map((q, qi) => ({ ...q, n: qi + 1, haystack: `${q.q} ${q.a}`.toLowerCase() })),
}));

const markBtn = (on: boolean) =>
  cn(
    "inline-flex h-10 items-center gap-1.5 rounded-md border px-3 text-sm font-semibold transition-colors",
    on ? "border-ink bg-ink text-ink-fg" : "border-line bg-surface hover:border-line-strong hover:bg-surface-2",
  );

/** Every question by category as a table-like list, answers folded away. Searchable by question and answer text. */
export function QuestionBrowser({ onPractice }: { onPractice: (category: string) => void }) {
  const s = useProgress();
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const searchId = useId();

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const groups = byCategory
    .map((g) => ({ ...g, shown: terms.length ? g.questions.filter((q) => terms.every((t) => q.haystack.includes(t))) : g.questions }))
    .filter((g) => g.shown.length > 0);
  const shownCount = groups.reduce((n, g) => n + g.shown.length, 0);

  const clear = () => {
    setQuery("");
    searchRef.current?.focus();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="relative min-w-0 sm:w-80">
          <label htmlFor={searchId} className="sr-only">
            Search questions and answers
          </label>
          <Search size={17} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            ref={searchRef}
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder="Search questions, e.g. chunking"
            autoComplete="off"
            className="h-10 w-full rounded-md border border-line bg-surface pr-10 pl-9 text-[15px] text-fg placeholder:text-muted hover:border-line-strong focus:border-fg [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={clear} aria-label="Clear search" className="absolute top-0 right-0 grid size-10 place-items-center rounded-md text-muted hover:text-fg">
              <X size={16} aria-hidden />
            </button>
          )}
        </div>
        <p role="status" className="text-sm font-semibold text-muted tabular-nums">
          {terms.length ? `${shownCount} of ${allQuestions.length} questions` : `${allQuestions.length} questions`}
        </p>
      </div>

      {groups.length === 0 && (
        <Card className="grid place-items-center px-6 py-14 text-center">
          <SearchX size={26} aria-hidden className="text-muted" />
          <p className="mt-3 font-semibold">No questions match &ldquo;{query.trim()}&rdquo;</p>
          <p className="mt-1 text-sm text-muted">Try fewer or different words.</p>
          <button type="button" onClick={clear} className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-md border border-line-strong px-4 text-sm font-semibold hover:bg-surface-2">
            <X size={15} aria-hidden /> Clear search
          </button>
        </Card>
      )}

      {groups.map(({ name, ci, questions, shown }) => {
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
                    <span className="sr-only">Mastered </span>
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
              {shown.map((q) => {
                const st = statusOf(s.practice, q.id);
                return (
                  <li key={q.id}>
                    <details className="group">
                      <summary className="flex min-h-12 cursor-pointer list-none items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-2 sm:grid sm:grid-cols-[2.5rem_minmax(0,1fr)_7rem_1.5rem] sm:items-center sm:px-5 [&::-webkit-details-marker]:hidden">
                        <span className="hidden font-mono text-[13px] text-muted tabular-nums sm:block">{String(q.n).padStart(2, "0")}</span>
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
