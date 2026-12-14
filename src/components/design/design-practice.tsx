"use client";
import { useEffect, useId, useState } from "react";
import { ArrowUp, Check, Dices, Pause, Play, RotateCcw } from "lucide-react";
import { Button, Card, Pill, SectionTitle, cn } from "@/components/ui";
import { designPrompts } from "@/data/content";
import { TOTAL_MS, fmtClock, stageAt, stages } from "./framework";
import { useCountdown, type CountdownStatus } from "./use-countdown";

const spoken = (ms: number) => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  const parts = [m ? `${m} minute${m === 1 ? "" : "s"}` : "", s ? `${s} second${s === 1 ? "" : "s"}` : ""].filter(Boolean);
  return parts.join(" ") || "0 seconds";
};

function scrollToHeading(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
}

const statusMeta: Record<CountdownStatus, { label: string; cls: string; dot: string }> = {
  idle: { label: "Ready", cls: "bg-surface-2 text-muted", dot: "bg-muted" },
  running: { label: "Running", cls: "bg-green-500/15 text-green-700 dark:text-green-400", dot: "bg-green-600 dark:bg-green-400 animate-pulse" },
  paused: { label: "Paused", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-400", dot: "bg-amber-500" },
  done: { label: "Time's up", cls: "bg-brand text-brand-ink", dot: "bg-brand-ink" },
};

/** Mock interview timer with a prompt picker, and the list of practice prompts that feeds it. */
export function DesignPractice() {
  const [choice, setChoice] = useState<"random" | number>(0);
  const [promptIndex, setPromptIndex] = useState(0);
  const timer = useCountdown(TOTAL_MS);
  const selectId = useId();
  const clockLabelId = useId();

  const { status, elapsed, remaining } = timer;
  const done = status === "done";
  const cur = stageAt(elapsed);
  const stage = stages[cur];
  const nextStage = stages[cur + 1];
  const stageLeft = done ? 0 : stage.end * 60_000 - elapsed;
  const stageFill = done ? 1 : (elapsed - stage.start * 60_000) / (stage.minutes * 60_000);
  const clock = fmtClock(remaining);

  // Show the time left in the tab title while the clock runs, so it's visible from your drawing tool.
  useEffect(() => {
    if (status !== "running") return;
    const prev = document.title;
    document.title = `${clock} left · Mock interview`;
    return () => {
      document.title = prev;
    };
  }, [status, clock]);

  const drawRandom = () => {
    if (designPrompts.length < 2) return;
    let i = promptIndex;
    while (i === promptIndex) i = Math.floor(Math.random() * designPrompts.length);
    setPromptIndex(i);
  };

  const onSelect = (v: string) => {
    if (v === "random") {
      setChoice("random");
      drawRandom();
    } else {
      const i = Number(v);
      setChoice(i);
      setPromptIndex(i);
    }
  };

  const practice = (i: number) => {
    setChoice(i);
    setPromptIndex(i);
    timer.reset();
    requestAnimationFrame(() => scrollToHeading("mock-title"));
  };

  const announce =
    status === "idle"
      ? ""
      : status === "paused"
        ? `Paused with ${spoken(remaining)} left.`
        : done
          ? "Time is up. Summarise your design and the trade-offs you would revisit."
          : `Stage ${cur + 1} of ${stages.length}: ${stage.name}, ${stage.minutes} minutes.`;

  const meta = statusMeta[status];

  return (
    <>
      <section id="mock-interview" aria-labelledby="mock-title" className="mt-14">
        <SectionTitle
          title={
            <span id="mock-title" tabIndex={-1} className="rounded-md">
              Mock interview timer
            </span>
          }
          subtitle="Pick a prompt, start the clock and talk through each stage out loud, ideally while drawing."
        />
        <Card className="overflow-hidden">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)]">
            <div className="min-w-0 p-5 sm:p-6 lg:p-8">
              <label htmlFor={selectId} className="text-sm font-semibold">
                Prompt
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <select
                  id={selectId}
                  value={String(choice)}
                  onChange={(e) => onSelect(e.target.value)}
                  className="h-11 w-full min-w-0 cursor-pointer rounded-xl border border-line bg-bg px-3 text-[15px] transition-colors hover:border-fg/40"
                >
                  <option value="random">Random prompt</option>
                  {designPrompts.map((p, i) => (
                    <option key={p} value={i}>
                      {i + 1}. {p}
                    </option>
                  ))}
                </select>
                {choice === "random" && (
                  <Button variant="secondary" onClick={drawRandom}>
                    <Dices size={16} aria-hidden /> Draw another
                  </Button>
                )}
              </div>
              <blockquote className="mt-4 rounded-xl border-l-4 border-brand bg-surface-2 px-4 py-3.5 text-lg leading-snug font-semibold text-balance">
                {designPrompts[promptIndex]}
              </blockquote>

              <div className="mt-7 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p id={clockLabelId} className="text-sm font-medium text-muted">
                    Time left
                  </p>
                  <div role="timer" aria-labelledby={clockLabelId} className="text-6xl leading-none font-bold tracking-tight tabular-nums sm:text-7xl">
                    {clock}
                  </div>
                </div>
                <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold", meta.cls)}>
                  <span aria-hidden className={cn("size-2 rounded-full", meta.dot)} />
                  {meta.label}
                </span>
              </div>

              <div className="mt-5 flex h-2 gap-1" aria-hidden>
                {stages.map((s) => {
                  const fill = done || s.i < cur ? 1 : s.i === cur ? stageFill : 0;
                  return (
                    <div key={s.name} style={{ flexGrow: s.minutes, flexBasis: 0 }} className="overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full bg-fg" style={{ width: `${fill * 100}%` }} />
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-xl border border-line p-4">
                {done ? (
                  <>
                    <div className="text-lg font-bold">Time&apos;s up</div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">Summarise your design in one minute: the architecture, the main trade-off and what you would improve first.</p>
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm text-muted">
                      <span>
                        {status === "idle" ? "First up" : "Now"} · stage {cur + 1} of {stages.length}
                      </span>
                      <span className="font-semibold text-fg tabular-nums">{fmtClock(stageLeft)} left in this stage</span>
                    </div>
                    <div className="mt-1 text-lg leading-snug font-bold">{stage.name}</div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{stage.hint}</p>
                    {nextStage && <p className="mt-3 border-t border-line pt-3 text-sm text-muted">Up next: {nextStage.name}</p>}
                  </>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {status === "running" ? (
                  <Button variant="dark" onClick={timer.pause} className="min-w-32">
                    <Pause size={16} aria-hidden /> Pause
                  </Button>
                ) : done ? (
                  <Button onClick={timer.restart} className="min-w-32">
                    <RotateCcw size={16} aria-hidden /> Start again
                  </Button>
                ) : (
                  <Button onClick={timer.start} className="min-w-32">
                    <Play size={16} aria-hidden /> {status === "paused" ? "Resume" : "Start"}
                  </Button>
                )}
                <Button variant="secondary" onClick={timer.reset} disabled={status === "idle"}>
                  <RotateCcw size={16} aria-hidden /> Reset
                </Button>
              </div>
              <p className="sr-only" aria-live="polite" aria-atomic="true">
                {announce}
              </p>
            </div>

            <div className="border-t border-line bg-surface-2/40 p-5 sm:p-6 lg:border-t-0 lg:border-l">
              <h3 className="text-sm font-semibold text-muted">Stages</h3>
              <ol className="mt-3 space-y-1">
                {stages.map((s) => {
                  const state = done || s.i < cur ? "done" : s.i === cur && status !== "idle" ? "current" : "todo";
                  return (
                    <li key={s.name} aria-current={state === "current" ? "step" : undefined} className={cn("rounded-xl px-3 py-2.5 transition-colors", state === "current" && "bg-brand text-brand-ink")}>
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums",
                            state === "done" ? "bg-ok text-white" : state === "current" ? "bg-brand-ink text-brand" : "border border-line bg-surface text-muted",
                          )}
                        >
                          {state === "done" ? <Check size={14} strokeWidth={3} aria-hidden /> : s.i + 1}
                        </span>
                        <span className={cn("min-w-0 flex-1 text-sm leading-snug font-medium", state === "done" && "text-muted")}>
                          {s.name}
                          <span className="sr-only">{state === "done" ? ", done" : state === "current" ? ", in progress" : ""}</span>
                        </span>
                        <span className={cn("shrink-0 text-xs font-semibold tabular-nums", state !== "current" && "text-muted")}>{state === "current" ? fmtClock(stageLeft) : `${s.minutes} min`}</span>
                      </div>
                      {state === "current" && (
                        <div className="mt-2 ml-9 h-1 overflow-hidden rounded-full bg-brand-ink/15" aria-hidden>
                          <div className="h-full rounded-full bg-brand-ink" style={{ width: `${stageFill * 100}%` }} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </Card>
      </section>

      <section id="prompts" aria-labelledby="prompts-title" className="mt-14">
        <SectionTitle title={<span id="prompts-title">Practice prompts</span>} subtitle="GenAI system design prompts to practice on. Load one into the timer and talk it through." />
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {designPrompts.map((p, i) => {
            const loaded = i === promptIndex;
            return (
              <li key={p} className={cn("flex flex-col rounded-2xl border bg-surface p-5 transition-colors", loaded ? "border-fg" : "border-line hover:border-fg/30")}>
                <div className="flex items-start gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-2 text-xs font-bold tabular-nums">{i + 1}</span>
                  <p className="min-w-0 flex-1 leading-snug font-medium">{p}</p>
                </div>
                <div className="mt-4 flex flex-1 flex-wrap items-end justify-between gap-2">
                  {loaded ? <Pill tone="brand">In the timer</Pill> : <span />}
                  <Button variant={loaded ? "secondary" : "dark"} onClick={() => practice(i)} aria-label={`Practice this: ${p}`}>
                    <ArrowUp size={16} aria-hidden /> Practice this
                  </Button>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
