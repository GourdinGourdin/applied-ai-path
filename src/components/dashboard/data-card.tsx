"use client";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { AlertTriangle, Check, ClipboardCopy, Download, FileUp, RotateCcw, Upload } from "lucide-react";
import { todayKey, totalXp } from "@/lib/curriculum";
import { progressActions, type ProgressState } from "@/lib/progress";
import { Button, cn } from "@/components/ui";
import { RailCard, fmtNum, plural } from "./bits";

type Msg = { tone: "ok" | "warn" | "bad"; text: string };

const isObj = (v: unknown) => typeof v === "object" && v !== null && !Array.isArray(v);

/** Throws if the text isn't a progress export this app can load. */
function validate(text: string) {
  const raw = JSON.parse(text);
  if (!isObj(raw) || raw.v !== 1 || !isObj(raw.done)) throw new Error("Not a progress export");
  for (const k of ["practice", "xpLog", "prefs"]) if (k in raw && !isObj(raw[k])) throw new Error("Not a progress export");
}

function Status({ msg, className }: { msg: Msg | null; className?: string }) {
  if (!msg) return null;
  const Icon = msg.tone === "ok" ? Check : AlertTriangle;
  return (
    <p role={msg.tone === "bad" ? "alert" : "status"} className={cn("mt-2 flex items-start gap-2 text-[13px]", msg.tone === "ok" ? "text-ok" : msg.tone === "bad" ? "text-bad" : "text-warn", className)}>
      <Icon size={15} className="mt-0.5 shrink-0" aria-hidden />
      <span>{msg.text}</span>
    </p>
  );
}

/** Export, import and reset for the progress kept in this browser. */
export function DataCard({ s, className }: { s: ProgressState; className?: string }) {
  const [exportMsg, setExportMsg] = useState<Msg | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [importMsg, setImportMsg] = useState<Msg | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [resetMsg, setResetMsg] = useState<Msg | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);
  const ids = useId();

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  const ticked = Object.keys(s.done).length;
  const rated = Object.keys(s.practice).length;
  const xp = totalXp(s);
  const hasProgress = ticked > 0 || rated > 0;

  async function copy() {
    const json = progressActions.exportJson();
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
    const blob = new Blob([progressActions.exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `applied-ai-path-progress-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportMsg({ tone: "ok", text: "Downloaded a backup file." });
  }

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    file
      .text()
      .then((t) => {
        setText(t);
        setImportMsg(null);
      })
      .catch(() => setImportMsg({ tone: "bad", text: "Couldn't read that file." }));
  }

  function doImport() {
    const json = text.trim();
    try {
      validate(json);
      progressActions.importJson(json);
      setText("");
      setImportMsg({ tone: "ok", text: "Progress imported. Your dashboard now shows it." });
    } catch {
      setImportMsg({ tone: "bad", text: "That isn't a valid progress export. Paste the complete text you copied or downloaded from this page." });
    }
  }

  function closeConfirm() {
    setConfirming(false);
    requestAnimationFrame(() => resetRef.current?.focus());
  }

  function doReset() {
    progressActions.reset();
    setExportMsg(null);
    setFallback(null);
    setImportMsg(null);
    setResetMsg({ tone: "ok", text: "Progress reset. You're starting fresh." });
    closeConfirm();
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
      <div className="mt-4 grid gap-5 divide-line sm:grid-cols-3 sm:gap-0 sm:divide-x xl:grid-cols-1 xl:gap-5 xl:divide-x-0">
        <div className="sm:pr-5 xl:pr-0">
          <h3 className="eyebrow">Export</h3>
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
            Paste exported progress. This replaces what is in this browser.
          </label>
          <textarea
            id={`${ids}-import`}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (importMsg?.tone === "bad") setImportMsg(null);
            }}
            rows={2}
            spellCheck={false}
            placeholder='{"v":1,"done":{...}}'
            aria-invalid={importMsg?.tone === "bad" || undefined}
            aria-describedby={importMsg ? `${ids}-import-msg` : undefined}
            className={cn("mt-1.5 w-full resize-y rounded-md border bg-bg p-2 font-mono text-xs placeholder:text-muted", importMsg?.tone === "bad" ? "border-bad" : "border-line")}
          />
          <div className="mt-1.5 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" className="h-10" onClick={doImport} disabled={!text.trim()}>
              <Upload size={15} aria-hidden /> Import
            </Button>
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-semibold text-fg hover:bg-surface-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--focus)]">
              <FileUp size={15} aria-hidden /> Load a file
              <input type="file" accept="application/json,.json" onChange={onFile} className="sr-only" />
            </label>
          </div>
          <div id={`${ids}-import-msg`}>
            <Status msg={importMsg} />
          </div>
        </div>

        <div className="border-t border-line pt-5 sm:border-t-0 sm:pl-5 sm:pt-0 xl:border-t xl:pl-0 xl:pt-5">
          <h3 className="eyebrow">Reset</h3>
          {!confirming ? (
            <button
              ref={resetRef}
              type="button"
              onClick={() => {
                setResetMsg(null);
                setConfirming(true);
              }}
              disabled={!hasProgress}
              className="mt-2 inline-flex h-10 items-center gap-2 rounded-md border border-bad/50 px-3 text-sm font-semibold text-bad transition-colors hover:bg-bad/10 disabled:pointer-events-none disabled:opacity-50"
            >
              <RotateCcw size={15} aria-hidden /> Reset progress
            </button>
          ) : (
            <div
              role="group"
              aria-labelledby={`${ids}-reset-title`}
              onKeyDown={(e) => {
                if (e.key === "Escape") closeConfirm();
              }}
              className="mt-2 rounded-md border border-bad/50 bg-bad/5 p-3"
            >
              <p id={`${ids}-reset-title`} className="flex items-center gap-2 text-sm font-semibold text-bad">
                <AlertTriangle size={15} aria-hidden /> Reset all progress?
              </p>
              <p className="mt-1 text-[13px]">
                This removes {plural(ticked, "ticked item")}, {fmtNum(xp)} XP, your practice ratings and your activity history from this browser. It can&apos;t be undone, so
                export first if you might want it back.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={doReset} className="inline-flex h-10 items-center rounded-md bg-bad px-3 text-sm font-semibold text-surface hover:opacity-90">
                  Yes, reset everything
                </button>
                <button
                  ref={cancelRef}
                  type="button"
                  onClick={closeConfirm}
                  className="inline-flex h-10 items-center rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold text-fg transition-colors hover:bg-surface-2"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {!hasProgress && !confirming && !resetMsg && <p className="mt-1.5 text-[13px] text-muted">Nothing to reset yet.</p>}
          <Status msg={resetMsg} />
        </div>
      </div>
    </RailCard>
  );
}
