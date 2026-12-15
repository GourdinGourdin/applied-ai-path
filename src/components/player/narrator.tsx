"use client";
import { Gauge, Pause, Play, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const RATES = [1, 1.25, 1.5, 0.85];
const noop = () => () => {};

/** Strip inline markup so the voice reads words, not symbols. */
const speakable = (s: string) => s.replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/https?:\/\/\S+/g, "the link");

/** The most natural English voice the browser has. Neural/online voices first. */
function pickVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  const score = (v: SpeechSynthesisVoice) => {
    const n = v.name.toLowerCase();
    let s = 0;
    if (/natural|neural|online|premium|enhanced/.test(n)) s += 6;
    if (/google (uk|us) english|samantha|aria|jenny|ava|serena|daniel|libby|sonia/.test(n)) s += 4;
    if (v.lang === "en-US" || v.lang === "en-GB") s += 2;
    if (v.localService) s += 1;
    if (/compact|novelty|whisper|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|organ|albert|jester|superstar/.test(n)) s -= 20;
    return s;
  };
  return voices.sort((a, b) => score(b) - score(a))[0];
}

export type NarratorStatus = "idle" | "playing" | "paused";

/**
 * Reads a list of paragraphs aloud, one utterance each, and reports which one is being read.
 * Stops on unmount and whenever the text changes (new lesson step).
 */
export function useNarrator(parts: string[]) {
  const supported = useSyncExternalStore(
    noop,
    () => "speechSynthesis" in window,
    () => false,
  );
  const [status, setStatus] = useState<NarratorStatus>("idle");
  const [index, setIndex] = useState(-1);
  const [rateIdx, setRateIdx] = useState(0);
  const run = useRef(0);
  const key = parts.join("\u0000");

  const stop = useCallback(() => {
    run.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setStatus("idle");
    setIndex(-1);
  }, []);

  const speakFrom = useCallback(
    (from: number, rate: number) => {
      const synth = window.speechSynthesis;
      synth.cancel();
      const id = ++run.current;
      const voice = pickVoice();
      const next = (i: number) => {
        if (id !== run.current) return;
        if (i >= parts.length) {
          setStatus("idle");
          setIndex(-1);
          return;
        }
        const u = new SpeechSynthesisUtterance(speakable(parts[i]));
        if (voice) u.voice = voice;
        u.rate = rate;
        u.onstart = () => id === run.current && setIndex(i);
        u.onend = () => next(i + 1);
        u.onerror = (e) => {
          if (e.error !== "interrupted" && e.error !== "canceled") next(i + 1);
        };
        synth.speak(u);
      };
      setStatus("playing");
      setIndex(from);
      next(from);
    },
    [parts],
  );

  // A new lesson (or leaving the page) silences the old one.
  useEffect(() => stop, [key, stop]);

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (status === "playing") {
      synth.pause();
      setStatus("paused");
    } else if (status === "paused") {
      synth.resume();
      setStatus("playing");
    } else speakFrom(0, RATES[rateIdx]);
  };
  const cycleRate = () => {
    const nextIdx = (rateIdx + 1) % RATES.length;
    setRateIdx(nextIdx);
    if (status !== "idle") speakFrom(Math.max(0, index), RATES[nextIdx]);
  };
  const playFrom = (i: number) => speakFrom(i, RATES[rateIdx]);

  return { supported, status, index, rate: RATES[rateIdx], toggle, stop, cycleRate, playFrom };
}

/** Ada, the guide's avatar: a calm geometric face, animated while speaking. */
export function GuideAvatar({ speaking, size = 44 }: { speaking: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden className="shrink-0">
      <circle cx="22" cy="22" r="22" fill="var(--ink)" />
      <circle cx="22" cy="22" r="15" fill="var(--accent)" />
      <circle cx="17" cy="19" r="2" fill="var(--accent-ink)" />
      <circle cx="27" cy="19" r="2" fill="var(--accent-ink)" />
      <rect x="16" y="26" width="12" height="3" rx="1.5" fill="var(--accent-ink)" className={speaking ? "origin-center animate-[talk_0.45s_ease-in-out_infinite_alternate] [transform-box:fill-box]" : undefined} />
    </svg>
  );
}

export function NarratorBar({ n, minutes }: { n: ReturnType<typeof useNarrator>; minutes: number }) {
  if (!n.supported) return null;
  const speaking = n.status === "playing";
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface-2 p-3 sm:gap-4">
      <GuideAvatar speaking={speaking} />
      <div className="min-w-44 flex-1">
        <p className="text-sm font-bold">Ada, your AI guide</p>
        <p className="text-[13px] text-muted" aria-live="polite">
          {n.status === "playing" ? "Reading this lesson to you…" : n.status === "paused" ? "Paused" : `Listen to this lesson · about ${minutes} min`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={n.toggle}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-bold text-accent-ink hover:bg-accent-hover"
        >
          {speaking ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
          {speaking ? "Pause" : n.status === "paused" ? "Resume" : "Listen"}
        </button>
        <button
          type="button"
          onClick={n.cycleRate}
          aria-label={`Reading speed ${n.rate}×, change`}
          className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line-strong px-3 text-sm font-semibold tabular-nums hover:bg-surface-3"
        >
          <Gauge size={15} aria-hidden /> {n.rate}×
        </button>
        {n.status !== "idle" && (
          <button type="button" onClick={n.stop} aria-label="Stop reading" className="grid size-10 place-items-center rounded-md border border-line-strong hover:bg-surface-3">
            <Square size={14} aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
