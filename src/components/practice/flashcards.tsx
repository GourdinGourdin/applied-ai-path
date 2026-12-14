"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, ListOrdered, RotateCcw, Shuffle, Trophy } from "lucide-react";
import { Button, Card, Chip, Eyebrow, ProgressBar, cn } from "@/components/ui";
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
const toolBtn = "inline-flex h-10 items-center gap-2 rounded-md border border-line bg-surface px-3.5 text-sm font-semibold transition-colors hover:border-line-strong hover:bg-surface-2";
const navBtn =
  "inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-40";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="inline-flex h-10 items-center gap-2.5 rounded-md px-2.5 text-sm font-semibold transition-colors hover:bg-surface-2">
      <span aria-hidden className={cn("relative h-5 w-9 shrink-0 rounded-full border transition-colors", on ? "border-fg bg-fg" : "border-line-strong bg-surface-3")}>
        <span className={cn("absolute top-0.5 left-0.5 size-3.5 rounded-full bg-surface transition-transform", on && "translate-x-4")} />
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
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3" aria-hidden>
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
    // The control that was pressed disappears (summary) or becomes disabled (first card), so keep focus in the deck.
    if (finished || index <= 1) focusStage();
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
    if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    const t = e.target instanceof HTMLElement ? e.target : null;
    if (t?.closest("input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='dialog'], dialog")) return;
    // A modal (such as the mobile menu) covers the deck even when focus has fallen back to the body.
    if (document.querySelector("[aria-modal='true'], dialog[open]")) return;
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

  const position = finished ? deck.length : index + 1;

  return (
    <div ref={rootRef} className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-6">
      <div className="min-w-0 space-y-4">
        <div className="space-y-3">
          <div role="group" aria-label="Question category" className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <Chip key={c.name} active={cat === c.name} count={c.count} onClick={() => cat !== c.name && rebuild({ cat: c.name })}>
                {c.name}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={toolBtn} onClick={() => rebuild({ shuffled: true })}>
              <Shuffle size={16} aria-hidden /> Shuffle
            </button>
            {shuffled && (
              <button
                type="button"
                className={toolBtn}
                onClick={() => {
                  rebuild({ shuffled: false });
                  focusStage();
                }}
              >
                <ListOrdered size={16} aria-hidden /> In order
              </button>
            )}
            <Switch on={onlyPending} onChange={(v) => rebuild({ onlyPending: v })} label="Only review and unseen" />
          </div>
        </div>

        <div ref={stageRef} tabIndex={-1} role="group" aria-label="Flashcard" className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
          {!deck.length ? (
            <div className="grid place-items-center px-6 py-14 text-center">
              {onlyPending ? (
                <>
                  <span className="grid size-11 place-items-center rounded-md bg-ok-soft text-ok">
                    <Check size={22} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-bold tracking-tight">Nothing left to review here</h3>
                  <p className="mt-1 max-w-sm text-[15px] text-muted">You have mastered every question in {cat === ALL ? "the bank" : cat}. Turn off the filter to practice them all again.</p>
                  <Button
                    className="mt-5"
                    onClick={() => {
                      rebuild({ onlyPending: false });
                      focusStage();
                    }}
                  >
                    Show all questions
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-bold tracking-tight">No questions in this category yet</h3>
                  <p className="mt-1 max-w-sm text-[15px] text-muted">Pick another category above.</p>
                </>
              )}
            </div>
          ) : finished ? (
            <div className="px-5 py-10 text-center sm:px-8 sm:py-12">
              <span className="mx-auto grid size-12 place-items-center rounded-md bg-ok-soft text-ok">
                <Trophy size={24} aria-hidden />
              </span>
              <Eyebrow className="mt-4">Session summary</Eyebrow>
              <h3 className="mt-1 text-2xl font-bold tracking-tight">Deck complete</h3>
              <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">
                {rated ? `You rated ${rated} of ${deck.length} cards in this session.` : `You went through all ${deck.length} cards without rating them.`}
              </p>
              <dl className="mx-auto mt-6 grid max-w-xs grid-cols-2 divide-x divide-line rounded-lg border border-line">
                <div className="p-4">
                  <dt className="eyebrow">Knew it</dt>
                  <dd className="mt-1 text-2xl font-bold text-ok tabular-nums">{knew}</dd>
                </div>
                <div className="p-4">
                  <dt className="eyebrow">To review</dt>
                  <dd className="mt-1 text-2xl font-bold text-warn tabular-nums">{toReview.length}</dd>
                </div>
              </dl>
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
            <div className="p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Eyebrow>{current.category}</Eyebrow>
                <StatusPill status={statusOf(s.practice, current.id)} />
              </div>
              <h3 className="mt-4 text-xl leading-snug font-bold tracking-tight text-balance sm:text-2xl">{current.q}</h3>
              {revealed ? (
                <div className="mt-6 rounded-lg border border-line bg-surface-2 p-4 sm:p-5">
                  <Eyebrow className="flex items-center gap-1.5">
                    <Eye size={14} aria-hidden /> Model answer
                  </Eyebrow>
                  <p className="mt-2 text-[15px] leading-relaxed sm:text-base">{current.a}</p>
                </div>
              ) : (
                <p className="mt-6 rounded-lg border border-dashed border-line-strong p-4 text-sm leading-relaxed text-muted sm:p-5">
                  Answer out loud first, as you would in the interview. Then check yourself against the model answer.
                </p>
              )}
              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
                {revealed ? (
                  <>
                    <Button variant="secondary" onClick={() => rate("review")}>
                      <RotateCcw size={16} aria-hidden /> Review again
                    </Button>
                    <Button onClick={() => rate("know")}>
                      <Check size={18} aria-hidden /> I knew it
                    </Button>
                  </>
                ) : (
                  <Button onClick={reveal}>
                    <Eye size={18} aria-hidden /> Show answer
                  </Button>
                )}
              </div>
              <p className="mt-3 hidden items-center justify-end gap-x-3 gap-y-1 text-[13px] text-muted sm:flex sm:flex-wrap" aria-hidden>
                {revealed ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <Kbd>2</Kbd> review again
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Kbd>1</Kbd> I knew it
                    </span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Kbd>Space</Kbd> show answer
                  </span>
                )}
              </p>
            </div>
          ) : null}

          {deck.length > 0 && (
            <div className="flex items-center gap-2 border-t border-line px-2 py-2 sm:gap-4 sm:px-4">
              <button type="button" className={navBtn} onClick={prev} disabled={!finished && index === 0} aria-label={finished ? "Back to last card" : "Previous card"}>
                <ArrowLeft size={18} aria-hidden />
                <span className="hidden sm:inline">Previous</span>
              </button>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <ProgressBar value={position / deck.length} height={6} className="flex-1" />
                <span className="shrink-0 text-sm font-semibold text-muted tabular-nums">
                  {position} of {deck.length}
                </span>
              </div>
              <button type="button" className={navBtn} onClick={next} disabled={finished} aria-label={isLast ? "Finish deck" : "Next card"}>
                <span className="hidden sm:inline">{isLast ? "Finish" : "Next"}</span>
                <ArrowRight size={18} aria-hidden />
              </button>
            </div>
          )}
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announce}
        </p>
      </div>

      <aside className="content-start" aria-label="Session progress and shortcuts">
        <Card className="xl:sticky xl:top-24">
          <div className="p-5">
            <Eyebrow>This session</Eyebrow>
            <p className="mt-1 text-lg font-bold tracking-tight tabular-nums">{deck.length ? `${rated} of ${deck.length} rated` : "No cards in this deck"}</p>
            <div className="mt-4 space-y-3">
              <Tally label="Knew it" value={knew} total={deck.length} bar="bg-ok" />
              <Tally label="Review again" value={toReview.length} total={deck.length} bar="bg-warn" />
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              Each question you know earns {XP.question} XP. Marking it for review takes the XP back until you know it.
            </p>
          </div>
          <div className="hidden border-t border-line p-5 sm:block">
            <Eyebrow>Keyboard shortcuts</Eyebrow>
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
          </div>
        </Card>
      </aside>
    </div>
  );
}
