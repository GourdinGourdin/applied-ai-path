"use client";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PASS_MARK, type QuizQuestion } from "@/data/lessons/types";
import { Button, ProgressBar, cn } from "@/components/ui";
import { Inline } from "./blocks";

function shuffle<T>(a: T[]): T[] {
  const out = [...a];
  for (let k = out.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [out[k], out[j]] = [out[j], out[k]];
  }
  return out;
}
const reorder = (q: QuizQuestion): QuizQuestion => {
  const order = shuffle(q.options.map((_, k) => k));
  return { ...q, options: order.map((k) => q.options[k]), answer: order.indexOf(q.answer) };
};

/**
 * One question at a time with instant feedback and an explanation, then a score.
 * onFinish fires once per attempt with the score (0..1); the parent decides what passing unlocks.
 */
export function Quiz({
  questions: source,
  title,
  onFinish,
  passed,
  doneSlot,
  passMark = PASS_MARK,
}: {
  questions: QuizQuestion[];
  title: string;
  onFinish: (score: number) => void;
  /** already passed before: show the result screen's "passed" state on retry too */
  passed?: boolean;
  /** what to show under a passing result (completion summary, next button) */
  doneSlot?: React.ReactNode;
  /** share of correct answers needed to pass */
  passMark?: number;
}) {
  // First try in the written order; every retry reshuffles questions and options so positions can't be memorised.
  const [questions, setQuestions] = useState(source);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [finished, setFinished] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const q = questions[i];
  const answered = picked !== null;
  const correct = answered && picked === q.answer;

  useEffect(() => {
    headingRef.current?.focus();
  }, [i, finished, attempt]);

  const choose = (o: number) => {
    if (answered) return;
    setPicked(o);
    if (o === q.answer) setRight((r) => r + 1);
  };
  const next = () => {
    if (i + 1 < questions.length) {
      setI(i + 1);
      setPicked(null);
    } else {
      const score = right / questions.length;
      setFinished(true);
      onFinish(score);
    }
  };
  const retry = () => {
    setQuestions(shuffle(source).map(reorder));
    setI(0);
    setPicked(null);
    setRight(0);
    setFinished(false);
    setAttempt((a) => a + 1);
  };

  if (finished) {
    const score = right / questions.length;
    const pass = score >= passMark - 1e-9;
    return (
      <div className="space-y-5">
        <div className={cn("rounded-lg border p-5", pass ? "border-ok bg-ok-soft" : "border-line bg-surface-2")}>
          <h3 ref={headingRef} tabIndex={-1} className="text-xl font-bold tracking-tight outline-none">
            {pass ? "Passed" : "Not quite yet"}: {right} of {questions.length} correct
          </h3>
          <p className="mt-1 text-[15px]">
            {pass
              ? "The site has checked your understanding and marked this complete."
              : `You need ${Math.ceil(passMark * questions.length - 1e-9)} of ${questions.length} to pass. Go back over the lesson, then try again.`}
          </p>
          <ProgressBar value={score} className="mt-4" color={pass ? "var(--ok)" : undefined} label={`${Math.round(score * 100)}% correct`} />
        </div>
        {pass || passed ? doneSlot : null}
        {!pass && (
          <Button onClick={retry}>
            <RotateCcw size={16} aria-hidden /> Try again
          </Button>
        )}
      </div>
    );
  }

  return (
    <div key={attempt}>
      <div className="flex items-center justify-between gap-3 text-sm text-muted">
        <span className="font-semibold">{title}</span>
        <span className="tabular-nums">
          Question {i + 1} of {questions.length}
        </span>
      </div>
      <ProgressBar value={(i + (answered ? 1 : 0)) / questions.length} className="mt-2" height={6} label="Quiz progress" />
      <h3 ref={headingRef} tabIndex={-1} className="mt-5 text-lg leading-snug font-bold tracking-tight outline-none sm:text-xl">
        <Inline text={q.q} />
      </h3>
      <ul className="mt-4 space-y-2.5" aria-label="Answers">
        {q.options.map((o, k) => {
          const isAnswer = k === q.answer;
          const isPicked = k === picked;
          return (
            <li key={k}>
              <button
                type="button"
                onClick={() => choose(k)}
                disabled={answered}
                aria-pressed={isPicked}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg border-2 p-4 text-left text-[15.5px] transition-colors",
                  !answered && "border-line bg-surface hover:border-fg",
                  answered && isAnswer && "border-ok bg-ok-soft",
                  answered && isPicked && !isAnswer && "border-bad bg-surface-2",
                  answered && !isAnswer && !isPicked && "border-line bg-surface opacity-70",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold",
                    answered && isAnswer ? "border-ok bg-ok text-surface" : answered && isPicked ? "border-bad bg-bad text-surface" : "border-line-strong",
                  )}
                >
                  {answered && isAnswer ? <Check size={14} strokeWidth={3} /> : answered && isPicked ? <X size={14} strokeWidth={3} /> : String.fromCharCode(65 + k)}
                </span>
                <span className="pt-0.5">
                  <Inline text={o} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {answered && (
          <div className={cn("mt-4 rounded-lg border p-4 text-[15px]", correct ? "border-ok/40 bg-ok-soft" : "border-line bg-surface-2")}>
            <p className="font-bold">{correct ? "Correct." : `Not quite. The answer is ${String.fromCharCode(65 + q.answer)}.`}</p>
            <p className="mt-1 leading-relaxed">
              <Inline text={q.explain} />
            </p>
          </div>
        )}
      </div>
      {answered && (
        <div className="mt-5">
          <Button onClick={next}>
            {i + 1 < questions.length ? "Next question" : "See my score"} <ArrowRight size={16} aria-hidden />
          </Button>
        </div>
      )}
    </div>
  );
}
