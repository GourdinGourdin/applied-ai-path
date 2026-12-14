"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, Keyboard, ListOrdered, RotateCcw, Shuffle, Trophy } from "lucide-react";
import { Button, Card, Pill, cn } from "@/components/ui";
import { XP, allQuestions } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { ALL, Kbd, StatusPill, categories, questionById, rateQuestion, statusOf, type Rating } from "./shared";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Question ids for a deck. Built in event handlers only, so the first render is the same on server and client. */
function buildDeck(cat: string, onlyPending: boolean, shuffled: boolean, practice: Record<string, Rating>) {
  const ids = allQuestions.filter((q) => (cat === ALL || q.category === cat) && (!onlyPending || practice[q.id] !== "know")).map((q) => q.id);
  return shuffled ? shuffle(ids) : ids;
}

const chips = [{ name: ALL, count: allQuestions.length }, ...categories];
const shortcuts: [string, string[]][] = [
  ["Show answer", ["Space", "Enter"]],
  ["I knew it", ["1"]],
  ["Review again", ["2"]],
  ["Previous or next card", ["←", "→"]],
];
const toolBtn = "inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3.5 text-sm font-semibold transition-colors hover:bg-surface-2";
const navBtn =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-colors hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-40";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="inline-flex h-11 items-center gap-2.5 rounded-xl px-2.5 text-sm font-semibold transition-colors hover:bg-surface-2">
      <span aria-hidden className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", on ? "bg-ok" : "bg-fg/20")}>
        <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform", on && "translate-x-4")} />
      </span>
      {label}
    </button>
  );
}

function Tally({ label, value, total, bar }: { label: string; value: number; total: number; bar: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{value}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <div className={cn("h-full rounded-full transition-[width] duration-300", bar)} style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
      </div>
    </div>
  );
}

/** Flashcard practice: one question at a time, reveal, self-rate. */
export function Flashcards({ initialCategory = ALL }: { initialCategory?: string }) {
  const s = useProgress();
  const [cat, setCat] = useState(initialCategory);
  const [onlyPending, setOnlyPending] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [deck, setDeck] = useState<string[]>(() => buildDeck(initialCategory, false, false, {}));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [results, setResults] = useState<Record<string, Rating>>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useRef(false);

  const current = finished ? undefined : questionById.get(deck[index]);
  const isLast = index + 1 >= deck.length;
  const rated = Object.keys(results).length;
  const knew = Object.values(results).filter((r) => r === "know").length;
  const toReview = deck.filter((id) => results[id] === "review");

  const focusStage = () => requestAnimationFrame(() => stageRef.current?.focus({ preventScroll: true }));

  function start(next: string[]) {
    setDeck(next);
    setIndex(0);
    setRevealed(false);
    setFinished(false);
    setResults({});
  }

  function rebuild(o: { cat?: string; onlyPending?: boolean; shuffled?: boolean }) {
    const c = o.cat ?? cat;
    const p = o.onlyPending ?? onlyPending;
    const sh = o.shuffled ?? shuffled;
    setCat(c);
    setOnlyPending(p);
    setShuffled(sh);
    start(buildDeck(c, p, sh, s.practice));
  }

  function reveal() {
    if (!current || revealed) return;
    setRevealed(true);
    focusStage();
  }

  function next() {
    if (finished || !deck.length) return;
    setRevealed(false);
    if (isLast) {
      setFinished(true);
      focusStage();
    } else setIndex(index + 1);
  }

  function prev() {
    if (!deck.length) return;
    setRevealed(false);
    if (finished) setFinished(false);
    else if (index > 0) setIndex(index - 1);
  }

  function rate(r: Rating) {
    if (!current || !revealed) return;
    rateQuestion(current.id, r);
    setResults((x) => ({ ...x, [current.id]: r }));
    setRevealed(false);
    if (isLast) setFinished(true);
    else setIndex(index + 1);
    focusStage();
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target instanceof HTMLElement ? e.target : null;
    if (t?.closest("input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='dialog']")) return;
    const inside = Boolean(t && rootRef.current?.contains(t));
    const onControl = Boolean(t?.closest("button, a[href], summary, [role='switch'], [role='button']"));
    // Outside the deck, only react when nothing interactive has focus and the card is on screen.
    if (!inside && (onControl || !inView.current)) return;
    switch (e.key) {
      case " ":
      case "Enter":
        if (onControl || !current || revealed) return;
        e.preventDefault();
        reveal();
        break;
      case "1":
      case "2":
        if (e.repeat || !current || !revealed) return;
        e.preventDefault();
        rate(e.key === "1" ? "know" : "review");
        break;
      case "ArrowRight":
        if (finished || !deck.length) return;
        e.preventDefault();
        next();
        break;
      case "ArrowLeft":
        if (!finished && index === 0) return;
        e.preventDefault();
        prev();
        break;
    }
  });

  useEffect(() => {
    const h = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const announce = !deck.length
    ? "No cards in this deck."
    : finished
      ? `Deck complete. You rated ${rated} cards: ${knew} known, ${toReview.length} to review.`
      : current
        ? revealed
          ? `Model answer: ${current.a}`
          : `Card ${index + 1} of ${deck.length}. ${current.q}`
        : "";

  return (
    <div ref={rootRef} className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-6">
      <div className="min-w-0 space-y-4">
        <div className="space-y-3">
          <div role="group" aria-label="Question category" className="flex flex-wrap gap-2">
            {chips.map((c) => {
              const active = cat === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => !active && rebuild({ cat: c.name })}
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
                    active ? "border-fg bg-fg text-bg" : "border-line bg-surface text-fg hover:border-fg/40 hover:bg-surface-2",
                  )}
                >
                  {c.name}
                  <span className={cn("rounded-full px-1.5 py-px text-xs tabular-nums", active ? "bg-bg/20" : "bg-surface-2 text-muted")}>{c.count}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={toolBtn} onClick={() => rebuild({ shuffled: true })}>
              <Shuffle size={16} aria-hidden /> Shuffle
            </button>
            {shuffled && (
              <button type="button" className={toolBtn} onClick={() => rebuild({ shuffled: false })}>
                <ListOrdered size={16} aria-hidden /> In order
              </button>
            )}
            <Switch on={onlyPending} onChange={(v) => rebuild({ onlyPending: v })} label="Only review and unseen" />
          </div>
        </div>

        <div ref={stageRef} tabIndex={-1} role="group" aria-label="Flashcard" className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_3px_rgba(0,0,0,.05)]">
          {!deck.length ? (
            <div className="grid place-items-center px-6 py-14 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-green-500/15 text-green-700 dark:text-green-400">
                <Check size={22} aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-bold">Nothing left to review here</h3>
              <p className="mt-1 max-w-sm text-muted">You have mastered every question in {cat === ALL ? "the bank" : cat}. Turn off the filter to practice them all again.</p>
              <Button className="mt-5" onClick={() => rebuild({ onlyPending: false })}>
                Show all questions
              </Button>
            </div>
          ) : finished ? (
            <div className="px-5 py-10 text-center sm:px-8 sm:py-12">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand text-brand-ink">
                <Trophy size={26} aria-hidden />
              </span>
              <h3 className="mt-4 text-2xl font-bold tracking-tight">Deck complete</h3>
              <p className="mx-auto mt-2 max-w-md text-muted">
                {rated ? `You rated ${rated} of ${deck.length} cards in this session.` : `You went through all ${deck.length} cards without rating them.`}
              </p>
              <div className="mx-auto mt-6 grid max-w-xs grid-cols-2 gap-3">
                <div className="rounded-xl bg-green-500/10 p-4">
                  <div className="text-2xl font-bold tabular-nums text-green-700 dark:text-green-400">{knew}</div>
                  <div className="text-sm text-muted">Knew it</div>
                </div>
                <div className="rounded-xl bg-amber-500/10 p-4">
                  <div className="text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">{toReview.length}</div>
                  <div className="text-sm text-muted">To review</div>
                </div>
              </div>
              <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                <Button
                  onClick={() => {
                    start(buildDeck(cat, onlyPending, shuffled, s.practice));
                    focusStage();
                  }}
                >
                  <RotateCcw size={16} aria-hidden /> Restart deck
                </Button>
                {toReview.length > 0 && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      start(shuffled ? shuffle(toReview) : toReview);
                      focusStage();
                    }}
                  >
                    Practice the {toReview.length} to review
                  </Button>
                )}
                <Button variant="ghost" onClick={prev}>
                  <ArrowLeft size={16} aria-hidden /> Back to last card
                </Button>
              </div>
            </div>
          ) : current ? (
            <>
              <div className="h-1 bg-surface-2" aria-hidden>
                <div className="h-full bg-fg transition-[width] duration-300" style={{ width: `${((index + 1) / deck.length) * 100}%` }} />
              </div>
              <div className="p-5 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill>{current.category}</Pill>
                  <StatusPill status={statusOf(s.practice, current.id)} />
                </div>
                <h3 className="mt-5 text-xl leading-snug font-bold tracking-tight text-balance sm:text-2xl">{current.q}</h3>
                {revealed ? (
                  <div className="mt-6 rounded-xl border border-line bg-surface-2 p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-muted">
                      <Eye size={16} aria-hidden /> Model answer
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed sm:text-base">{current.a}</p>
                  </div>
                ) : (
                  <p className="mt-6 rounded-xl border border-dashed border-line p-4 text-sm text-muted sm:p-5">
                    Answer out loud first, as you would in the interview. Then check yourself against the model answer.
                  </p>
                )}
                <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                  {revealed ? (
                    <>
                      <Button onClick={() => rate("know")} className="sm:flex-1">
                        <Check size={18} aria-hidden /> I knew it
                        <span className="hidden sm:inline-flex" aria-hidden>
                          <Kbd>1</Kbd>
                        </span>
                      </Button>
                      <Button variant="secondary" onClick={() => rate("review")} className="sm:flex-1">
                        <RotateCcw size={16} aria-hidden /> Review again
                        <span className="hidden sm:inline-flex" aria-hidden>
                          <Kbd>2</Kbd>
                        </span>
                      </Button>
                    </>
                  ) : (
                    <Button variant="dark" onClick={reveal} className="sm:flex-1">
                      <Eye size={18} aria-hidden /> Show answer
                      <span className="hidden sm:inline-flex" aria-hidden>
                        <Kbd>Space</Kbd>
                      </span>
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-line px-2 py-2 sm:px-4">
                <button type="button" className={navBtn} onClick={prev} disabled={index === 0} aria-label="Previous card">
                  <ArrowLeft size={18} aria-hidden />
                  <span className="hidden sm:inline">Previous</span>
                </button>
                <span className="text-sm font-medium text-muted tabular-nums">
                  Card {index + 1} of {deck.length}
                </span>
                <button type="button" className={navBtn} onClick={next} aria-label={isLast ? "Finish deck" : "Next card"}>
                  <span className="hidden sm:inline">{isLast ? "Finish" : "Next"}</span>
                  <ArrowRight size={18} aria-hidden />
                </button>
              </div>
            </>
          ) : null}
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announce}
        </p>
      </div>

      <aside className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-1" aria-label="Session progress and shortcuts">
        <Card className="p-5">
          <h3 className="font-bold">This session</h3>
          <p className="mt-1 text-sm text-muted tabular-nums">{deck.length ? `${rated} of ${deck.length} cards rated` : "No cards in this deck"}</p>
          <div className="mt-4 space-y-3">
            <Tally label="Knew it" value={knew} total={deck.length} bar="bg-green-600 dark:bg-green-400" />
            <Tally label="Review again" value={toReview.length} total={deck.length} bar="bg-amber-500" />
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-muted">
            Each question you know earns {XP.question} XP. Marking it for review takes the XP back until you know it.
          </p>
        </Card>
        <Card className="hidden p-5 sm:block">
          <h3 className="flex items-center gap-2 font-bold">
            <Keyboard size={16} aria-hidden /> Keyboard shortcuts
          </h3>
          <dl className="mt-3 space-y-2.5 text-sm">
            {shortcuts.map(([label, keys]) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <dt>{label}</dt>
                <dd className="flex gap-1">
                  {keys.map((k) => (
                    <Kbd key={k}>{k}</Kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </aside>
    </div>
  );
}
