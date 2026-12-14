"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUp, Check, Dices, ListOrdered, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { Button, Card, Eyebrow, Pill, SectionTitle, cn } from "@/components/ui";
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

const statusMeta: Record<CountdownStatus, { label: string; dot: string }> = {
  idle: { label: "Ready", dot: "bg-ink-muted" },
  running: { label: "Running", dot: "bg-ok" },
  paused: { label: "Paused", dot: "bg-warn" },
  done: { label: "Time's up", dot: "bg-accent" },
};

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Mock interview timer with a prompt picker, and the list of practice prompts that feeds it. */
export function DesignPractice() {
  const [choice, setChoice] = useState<"random" | number>(0);
  const [promptIndex, setPromptIndex] = useState(0);
  const timer = useCountdown(TOTAL_MS);
  const selectId = useId();
  const clockLabelId = useId();
  const controlsRef = useRef<HTMLDivElement>(null);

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
    const ours = `${clock} left · Mock interview`;
    document.title = ours;
    return () => {
      // After a client-side navigation the next page has already set its own title: leave it alone.
      if (document.title === ours) document.title = prev;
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

  // Reset disables itself, so hand focus to the Start button that takes its place as the next action.
  const resetTimer = () => {
    timer.reset();
    requestAnimationFrame(() => controlsRef.current?.querySelector("button")?.focus());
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
      <section id="mock-interview" aria-labelledby="mock-title" className="mt-12">
        <SectionTitle
          icon={<Timer size={20} aria-hidden className="text-muted" />}
          title={
            <span id="mock-title" tabIndex={-1} className="rounded-md">
              Mock interview timer
            </span>
          }
          subtitle="Pick a prompt, start the clock and talk through each stage out loud, ideally while drawing."
        />
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0 space-y-4">
            <Card className="p-5">
              <label htmlFor={selectId} className="eyebrow">
                Prompt
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <select
                  id={selectId}
                  value={String(choice)}
                  onChange={(e) => onSelect(e.target.value)}
                  className="h-11 w-full min-w-0 cursor-pointer rounded-md border border-line bg-surface px-3 text-[15px] transition-colors hover:border-line-strong"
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
              <blockquote className="mt-4 rounded-md border-l-2 border-line-strong bg-surface-2 px-4 py-3 text-[17px] leading-snug font-semibold text-balance">
                {designPrompts[promptIndex]}
              </blockquote>
            </Card>

            <div className="ink-lines rounded-xl bg-ink p-5 text-ink-fg sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p id={clockLabelId} className="eyebrow !text-ink-muted">
                  Time left
                </p>
                <span className="inline-flex items-center gap-2 rounded-md bg-ink-2 px-2.5 py-1 text-[13px] font-semibold ring-1 ring-ink-fg/10 ring-inset">
                  <span aria-hidden className={cn("size-2 rounded-full", meta.dot)} />
                  {meta.label}
                </span>
              </div>
              <div role="timer" aria-labelledby={clockLabelId} className="mt-2 font-mono text-6xl leading-none font-semibold tracking-tight tabular-nums sm:text-7xl">
                {clock}
              </div>

              <div className="mt-5 flex h-1.5 gap-[3px]" aria-hidden>
                {stages.map((s) => {
                  const fill = done || s.i < cur ? 1 : s.i === cur ? stageFill : 0;
                  const isCur = s.i === cur && !done && status !== "idle";
                  return (
                    <div key={s.name} style={{ flexGrow: s.minutes, flexBasis: 0 }} className="overflow-hidden rounded-full bg-ink-fg/15">
                      <div className={cn("h-full", isCur ? "bg-accent" : "bg-ink-fg/60")} style={{ width: `${fill * 100}%` }} />
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-ink-fg/15 pt-4">
                {done ? (
                  <>
                    <p className="text-lg font-bold">Time&apos;s up</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">Summarise your design in one minute: the architecture, the main trade-off and what you would improve first.</p>
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="eyebrow !text-ink-muted">
                        {status === "idle" ? "First up" : "Now"} · stage {cur + 1} of {stages.length}
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums">{fmtClock(stageLeft)} left in stage</span>
                    </div>
                    <p className="mt-1 text-lg leading-snug font-bold">{stage.name}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{stage.hint}</p>
                    {nextStage && <p className="mt-2 text-sm text-ink-muted">Up next: {nextStage.name}</p>}
                  </>
                )}
              </div>

              <div ref={controlsRef} className="mt-5 flex flex-wrap gap-2">
                {/* One button that swaps between start and pause, so keyboard focus stays put. */}
                {status === "running" ? (
                  <Button variant="inverse" onClick={timer.pause} className="min-w-32">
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
                <Button variant="inverse" onClick={resetTimer} disabled={status === "idle"}>
                  <RotateCcw size={16} aria-hidden /> Reset
                </Button>
              </div>
              <p className="sr-only" aria-live="polite" aria-atomic="true">
                {announce}
              </p>
            </div>
          </div>

          <Card className="p-4 lg:sticky lg:top-24">
            <Eyebrow className="px-2 pt-1">Stages</Eyebrow>
            <ol className="mt-2 space-y-0.5">
              {stages.map((s) => {
                const state = done || s.i < cur ? "done" : s.i === cur && status !== "idle" ? "current" : "todo";
                return (
                  <li key={s.name} aria-current={state === "current" ? "step" : undefined} className={cn("rounded-md px-2 py-2", state === "current" && "bg-surface-2")}>
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums",
                          state === "done" ? "bg-ok text-surface" : state === "current" ? "bg-accent text-accent-ink" : "border border-line-strong text-muted",
                        )}
                      >
                        {state === "done" ? <Check size={14} strokeWidth={3} aria-hidden /> : s.i + 1}
                      </span>
                      <span className={cn("min-w-0 flex-1 text-sm leading-snug", state === "current" ? "font-bold" : "font-medium", state === "done" && "text-muted")}>
                        {s.name}
                        <span className="sr-only">{state === "done" ? ", done" : state === "current" ? ", in progress" : ""}</span>
                      </span>
                      <span className={cn("shrink-0 font-mono text-xs font-semibold tabular-nums", state !== "current" && "text-muted")}>
                        {state === "current" ? fmtClock(stageLeft) : `${s.minutes}m`}
                      </span>
                    </div>
                    {state === "current" && (
                      <div className="mt-2 ml-9 h-1 overflow-hidden rounded-full bg-surface-3" aria-hidden>
                        <div className="h-full rounded-full bg-accent" style={{ width: `${stageFill * 100}%` }} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>
      </section>

      <section id="prompts" aria-labelledby="prompts-title" className="mt-12">
        <SectionTitle
          icon={<ListOrdered size={20} aria-hidden className="text-muted" />}
          title={<span id="prompts-title">Practice prompts</span>}
          subtitle={`${designPrompts.length} GenAI system design prompts. Load one into the timer and talk it through.`}
        />
        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-3 border-b border-line bg-surface-2 px-5 py-2 sm:grid" aria-hidden>
            <span className="eyebrow">#</span>
            <span className="eyebrow">Prompt</span>
            <span className="eyebrow w-[9.5rem]" />
          </div>
          <ol className="divide-y divide-line">
            {designPrompts.map((p, i) => {
              const loaded = i === promptIndex;
              return (
                <li key={p} className="grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:px-5">
                  <span className="font-mono text-[13px] text-muted tabular-nums">{pad2(i + 1)}</span>
                  <p className="min-w-0 text-[15px] leading-snug font-medium">
                    {p}
                    {loaded && (
                      <Pill tone="dark" className="ml-2 align-middle">
                        In the timer
                      </Pill>
                    )}
                  </p>
                  <div className="col-start-2 sm:col-start-auto">
                    <Button variant="secondary" size="sm" className="h-10 w-[9.5rem]" onClick={() => practice(i)} aria-label={`Practice this: ${p}`}>
                      <ArrowUp size={16} aria-hidden /> Practice this
                    </Button>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      </section>
    </>
  );
}
