"use client";
import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode, type Ref } from "react";
import { AlertTriangle, Check, ClipboardCopy, Download, FileUp, RotateCcw, Upload } from "lucide-react";
import { exportBackup, importBackup } from "@/lib/backup";
import { todayKey, totalXp } from "@/lib/curriculum";
import { playerActions, usePlayer } from "@/lib/player";
import { repoActions, useLinkedRepos } from "@/lib/repo/store";
import { progressActions, sanitizeProgress, useStorageOk, type ProgressState } from "@/lib/progress";
import { Button, cn } from "@/components/ui";
import { RailCard, fmtNum, plural } from "./bits";

type Msg = { tone: "ok" | "warn" | "bad"; text: string };

/** A real export is a few kilobytes; anything near this size is the wrong file. */
const MAX_BYTES = 1_000_000;

interface Parsed {
  json: string;
  items: number;
  xp: number;
  ratings: number;
}

/** Check exported text before anything is replaced. Returns what it holds, or a message saying what is wrong. */
function readExport(text: string): Parsed | { error: string } {
  const json = text.trim();
  if (json.length > MAX_BYTES) return { error: "That is far too large to be a progress export, which is only a few kilobytes. Check you picked the right file." };
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { error: "That isn't complete JSON. Paste the whole export, from the first { to the last }." };
  }
  const next = sanitizeProgress(raw, true);
  if (!next) {
    const otherVersion = typeof raw === "object" && raw !== null && "v" in raw && (raw as { v: unknown }).v !== 1;
    return {
      error: otherVersion
        ? "That export comes from a different version of Applied AI Path and can't be loaded here."
        : "That JSON isn't a progress export. Use the text you copied or the file you downloaded from this card.",
    };
  }
  return { json, items: Object.keys(next.done).length, xp: totalXp(next), ratings: Object.keys(next.practice).length };
}

/** Always-mounted live region, so screen readers announce each new message. The message itself can take focus. */
function Status({ msg, id, ref }: { msg: Msg | null; id?: string; ref?: Ref<HTMLParagraphElement> }) {
  const Icon = msg?.tone === "ok" ? Check : AlertTriangle;
  return (
    <div id={id} role="status">
      {msg && (
        <p
          ref={ref}
          tabIndex={-1}
          className={cn("mt-2 flex items-start gap-2 text-[13px]", msg.tone === "ok" ? "text-ok" : msg.tone === "bad" ? "text-bad" : "text-warn")}
        >
          <Icon size={15} className="mt-0.5 shrink-0" aria-hidden />
          <span>{msg.text}</span>
        </p>
      )}
    </div>
  );
}

/** Inline "are you sure" box for actions that replace data. Focus starts on Cancel; Escape cancels. */
function Confirm({ title, confirmLabel, onConfirm, onCancel, children }: { title: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void; children: ReactNode }) {
  const id = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);
  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-body`}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onCancel();
        }
      }}
      className="mt-2 rounded-md border border-bad/50 bg-bad/5 p-3"
    >
      <p id={`${id}-title`} className="flex items-center gap-2 text-sm font-semibold text-bad">
        <AlertTriangle size={15} aria-hidden /> {title}
      </p>
      <p id={`${id}-body`} className="mt-1 text-[13px]">
        {children}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onConfirm} className="inline-flex h-10 items-center rounded-md bg-bad px-3 text-sm font-semibold text-surface hover:opacity-90">
          {confirmLabel}
        </button>
        <button
          ref={cancelRef}
          type="button"
          onClick={onCancel}
          className="inline-flex h-10 items-center rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold text-fg transition-colors hover:bg-surface-2"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

/** Export, import and reset for the progress kept in this browser. */
export function DataCard({ s, className }: { s: ProgressState; className?: string }) {
  const storageOk = useStorageOk();
  const player = usePlayer();
  const repos = useLinkedRepos();
  const [exportMsg, setExportMsg] = useState<Msg | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [importMsg, setImportMsg] = useState<Msg | null>(null);
  const [pending, setPending] = useState<Parsed | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetMsg, setResetMsg] = useState<Msg | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const importMsgRef = useRef<HTMLParagraphElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);
  const resetMsgRef = useRef<HTMLParagraphElement>(null);
  const ids = useId();

  const ticked = Object.keys(s.done).length;
  const rated = Object.keys(s.practice).length;
  const xp = totalXp(s);
  const hasProgress = ticked > 0 || rated > 0 || Object.keys(player.place).length > 0 || Object.keys(player.best).length > 0 || Object.keys(repos).length > 0;

  const focusLater = (el: { current: HTMLElement | null }) => requestAnimationFrame(() => el.current?.focus());

  async function copy() {
    const json = exportBackup();
    try {
      await navigator.clipboard.writeText(json);
      setFallback(null);
      setExportMsg({ tone: "ok", text: "Copied. Paste it into the import box on your other device, or keep it somewhere safe." });
    } catch {
      setFallback(json);
      setExportMsg({ tone: "warn", text: "Your browser blocked clipboard access. Select the text below and copy it yourself." });
    }
  }

  function download() {
    const name = `applied-ai-path-progress-${todayKey()}.json`;
    const blob = new Blob([exportBackup()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportMsg({ tone: "ok", text: `Downloaded ${name}.` });
  }

  function apply(p: Parsed) {
    let result: { items: number; dropped: number };
    try {
      result = importBackup(p.json);
    } catch {
      setPending(null);
      setImportMsg({ tone: "bad", text: "That isn't a progress export this version can load." });
      return;
    }
    setPending(null);
    setText("");
    setExportMsg(null);
    setFallback(null);
    setResetMsg(null);
    const { items, dropped } = result;
    const skipped = dropped > 0 ? ` Skipped ${plural(dropped, "item")} that this version doesn't have.` : "";
    setImportMsg({ tone: "ok", text: `Imported ${plural(items, "completed item")} and ${fmtNum(p.xp)} XP. Your dashboard now shows it.${skipped}` });
    focusLater(importMsgRef);
  }

  /** Validate, then import straight away, or ask first when it would replace existing progress. False when the text was rejected. */
  function startImport(source: string, from?: string) {
    const r = readExport(source);
    if ("error" in r) {
      setPending(null);
      setImportMsg({ tone: "bad", text: from ? `${from}: ${r.error}` : r.error });
      return false;
    }
    setImportMsg(null);
    if (hasProgress) setPending(r);
    else apply(r);
    return true;
  }

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setImportMsg({ tone: "bad", text: `${file.name} is ${fmtNum(Math.round(file.size / 1024))} KB. A progress export is only a few kilobytes, so this is the wrong file.` });
      return;
    }
    file
      .text()
      .then((t) => {
        // Keep a valid file's text in the box while the replace is confirmed, so Cancel leaves it there.
        if (startImport(t, file.name) && hasProgress) setText(t);
      })
      .catch(() => setImportMsg({ tone: "bad", text: `Couldn't read ${file.name}.` }));
  }

  function cancelImport() {
    setPending(null);
    focusLater(textRef);
  }

  function closeReset() {
    setConfirmingReset(false);
    focusLater(resetRef);
  }

  function doReset() {
    progressActions.reset();
    playerActions.reset();
    repoActions.reset();
    setConfirmingReset(false);
    setExportMsg(null);
    setFallback(null);
    setImportMsg(null);
    setPending(null);
    setResetMsg({ tone: "ok", text: "Progress and plan settings reset. You're starting fresh." });
    // The reset button is disabled now (nothing left to reset), so focus the confirmation instead.
    focusLater(resetMsgRef);
  }

  return (
    <RailCard
      className={className}
      id="data-title"
      title="Your data"
      sub={
        <>
          Saved in this browser only: {plural(ticked, "item")}, {fmtNum(xp)} XP, {plural(rated, "rating")}.
        </>
      }
    >
      {!storageOk && (
        <p role="alert" className="mt-3 flex items-start gap-2 rounded-md border border-warn/40 bg-warn/10 p-3 text-[13px] text-fg">
          <AlertTriangle size={15} className="mt-0.5 shrink-0 text-warn" aria-hidden />
          <span>This browser isn&apos;t saving your progress (storage is full or blocked). Download a backup before you close this tab.</span>
        </p>
      )}
      <div className="mt-4 grid gap-5 divide-line sm:grid-cols-3 sm:gap-0 sm:divide-x xl:grid-cols-1 xl:gap-5 xl:divide-x-0">
        <div className="sm:pr-5 xl:pr-0">
          <h3 className="eyebrow">Export</h3>
          <p className="mt-2 text-[13px] text-muted">Includes your progress, quiz scores, place in each course and linked repositories.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" className="h-10" onClick={copy}>
              <ClipboardCopy size={15} aria-hidden /> Copy
            </Button>
            <Button variant="ghost" size="sm" className="h-10" onClick={download}>
              <Download size={15} aria-hidden /> Download
            </Button>
          </div>
          <Status msg={exportMsg} />
          {fallback && (
            <div className="mt-2">
              <label htmlFor={`${ids}-export`} className="text-sm font-medium">
                Your progress as text
              </label>
              <textarea
                id={`${ids}-export`}
                readOnly
                value={fallback}
                onFocus={(e) => e.currentTarget.select()}
                rows={3}
                className="mt-1 w-full resize-y rounded-md border border-line bg-bg p-2 font-mono text-xs"
              />
            </div>
          )}
        </div>

        <div className="border-t border-line pt-5 sm:border-t-0 sm:px-5 sm:pt-0 xl:border-t xl:px-0 xl:pt-5">
          <h3 className="eyebrow">Import</h3>
          <label htmlFor={`${ids}-import`} className="mt-2 block text-[13px] text-muted">
            Paste an export. It replaces the progress, quiz scores, linked repositories and plan settings in this browser.
          </label>
          <textarea
            ref={textRef}
            id={`${ids}-import`}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setPending(null);
              if (importMsg?.tone === "bad") setImportMsg(null);
            }}
            rows={2}
            spellCheck={false}
            placeholder='{"v":1,"done":{...}}'
            aria-invalid={importMsg?.tone === "bad" || undefined}
            aria-describedby={importMsg ? `${ids}-import-msg` : undefined}
            className={cn("mt-1.5 w-full resize-y rounded-md border bg-bg p-2 font-mono text-xs placeholder:text-muted", importMsg?.tone === "bad" ? "border-bad" : "border-line")}
          />
          {pending ? (
            <Confirm title="Replace your progress?" confirmLabel="Yes, replace it" onConfirm={() => apply(pending)} onCancel={cancelImport}>
              This browser has {plural(ticked, "completed item")} and {fmtNum(xp)} XP. The import has {plural(pending.items, "completed item")}, {fmtNum(pending.xp)} XP and{" "}
              {plural(pending.ratings, "rating")}, and its own plan settings. Quiz scores and linked repositories are replaced too if the export has them. What is here now can&apos;t be brought back, so export it first if you might want it.
            </Confirm>
          ) : (
            <div className="mt-1.5 flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" className="h-10" onClick={() => startImport(text)} disabled={!text.trim()}>
                <Upload size={15} aria-hidden /> Import
              </Button>
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-semibold text-fg hover:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)">
                <FileUp size={15} aria-hidden /> Load a file
                <input type="file" accept="application/json,.json" onChange={onFile} className="sr-only" />
              </label>
            </div>
          )}
          <Status id={`${ids}-import-msg`} msg={importMsg} ref={importMsgRef} />
        </div>

        <div className="border-t border-line pt-5 sm:border-t-0 sm:pl-5 sm:pt-0 xl:border-t xl:pl-0 xl:pt-5">
          <h3 className="eyebrow">Reset</h3>
          {confirmingReset ? (
            <Confirm title="Reset all progress?" confirmLabel="Yes, reset everything" onConfirm={doReset} onCancel={closeReset}>
              This removes {plural(ticked, "completed item")}, {fmtNum(xp)} XP, your practice ratings, your activity history, quiz scores, linked repositories and plan settings from this browser. It
              can&apos;t be undone, so export first if you might want it back.
            </Confirm>
          ) : (
            <button
              ref={resetRef}
              type="button"
              onClick={() => {
                setResetMsg(null);
                setConfirmingReset(true);
              }}
              disabled={!hasProgress}
              className="mt-2 inline-flex h-10 items-center gap-2 rounded-md border border-bad/50 px-3 text-sm font-semibold text-bad transition-colors hover:bg-bad/10 disabled:pointer-events-none disabled:opacity-50"
            >
              <RotateCcw size={15} aria-hidden /> Reset progress
            </button>
          )}
          {!hasProgress && !confirmingReset && !resetMsg && <p className="mt-1.5 text-[13px] text-muted">Nothing to reset yet.</p>}
          <Status msg={resetMsg} ref={resetMsgRef} />
        </div>
      </div>
    </RailCard>
  );
}
