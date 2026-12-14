"use client";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { AlertTriangle, Check, ClipboardCopy, Download, FileUp, RotateCcw, Upload } from "lucide-react";
import { todayKey, totalXp } from "@/lib/curriculum";
import { progressActions, type ProgressState } from "@/lib/progress";
import { Button, Card, cn } from "@/components/ui";
import { CardHead, fmtNum } from "./bits";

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
    <p role={msg.tone === "bad" ? "alert" : "status"} className={cn("mt-3 flex items-start gap-2 text-sm", msg.tone === "ok" ? "text-ok" : msg.tone === "bad" ? "text-bad" : "text-warn", className)}>
      <Icon size={16} className="mt-0.5 shrink-0" aria-hidden />
      <span>{msg.text}</span>
    </p>
  );
}

/** Export, import and reset for the progress kept in this browser. */
export function DataCard({ s }: { s: ProgressState }) {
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
    <Card className="p-6">
      <section aria-labelledby="data-title">
        <CardHead
          id="data-title"
          title="Your data"
          sub={
            <>
              Progress is saved in this browser only: {fmtNum(ticked)} ticked item{ticked === 1 ? "" : "s"}, {fmtNum(xp)} XP and {rated} practice rating{rated === 1 ? "" : "s"}.
              Export it to back it up or move it to another device.
            </>
          }
        />

        <div className="mt-6 grid gap-8 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-line">
          <div className="lg:pr-6">
            <h3 className="font-semibold">Export</h3>
            <p className="mt-1 text-sm text-muted">Copy your progress as text, or save it as a file.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={copy}>
                <ClipboardCopy size={16} aria-hidden /> Copy progress
              </Button>
              <Button variant="ghost" onClick={download}>
                <Download size={16} aria-hidden /> Download file
              </Button>
            </div>
            <Status msg={exportMsg} />
            {fallback && (
              <div className="mt-3">
                <label htmlFor={`${ids}-export`} className="text-sm font-medium">
                  Your progress as text
                </label>
                <textarea
                  id={`${ids}-export`}
                  readOnly
                  value={fallback}
                  onFocus={(e) => e.currentTarget.select()}
                  rows={4}
                  className="mt-1 w-full resize-y rounded-xl border border-line bg-bg p-3 font-mono text-xs"
                />
              </div>
            )}
          </div>

          <div className="lg:px-6">
            <h3 className="font-semibold">Import</h3>
            <p className="mt-1 text-sm text-muted">Importing replaces the progress currently in this browser.</p>
            <label htmlFor={`${ids}-import`} className="mt-4 block text-sm font-medium">
              Paste exported progress
            </label>
            <textarea
              id={`${ids}-import`}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (importMsg?.tone === "bad") setImportMsg(null);
              }}
              rows={3}
              spellCheck={false}
              placeholder='{"v":1,"done":{...}}'
              aria-invalid={importMsg?.tone === "bad" || undefined}
              aria-describedby={importMsg ? `${ids}-import-msg` : undefined}
              className={cn(
                "mt-1 w-full resize-y rounded-xl border bg-bg p-3 font-mono text-xs placeholder:text-muted/70",
                importMsg?.tone === "bad" ? "border-bad" : "border-line",
              )}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={doImport} disabled={!text.trim()}>
                <Upload size={16} aria-hidden /> Import progress
              </Button>
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-[15px] font-semibold text-fg hover:bg-surface-2 focus-within:outline-2 focus-within:outline-fg">
                <FileUp size={16} aria-hidden /> Load a file
                <input type="file" accept="application/json,.json" onChange={onFile} className="sr-only" />
              </label>
            </div>
            <div id={`${ids}-import-msg`}>
              <Status msg={importMsg} />
            </div>
          </div>

          <div className="lg:pl-6">
            <h3 className="font-semibold">Reset</h3>
            <p className="mt-1 text-sm text-muted">Clear everything and start the track from scratch.</p>
            {!confirming ? (
              <button
                ref={resetRef}
                type="button"
                onClick={() => {
                  setResetMsg(null);
                  setConfirming(true);
                }}
                disabled={!hasProgress}
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl border border-bad/40 px-4 text-[15px] font-semibold text-bad transition-colors hover:bg-bad/10 disabled:pointer-events-none disabled:opacity-50"
              >
                <RotateCcw size={16} aria-hidden /> Reset progress
              </button>
            ) : (
              <div
                role="group"
                aria-labelledby={`${ids}-reset-title`}
                onKeyDown={(e) => {
                  if (e.key === "Escape") closeConfirm();
                }}
                className="mt-4 rounded-xl border border-bad/40 bg-bad/5 p-4"
              >
                <p id={`${ids}-reset-title`} className="flex items-center gap-2 font-semibold text-bad">
                  <AlertTriangle size={16} aria-hidden /> Reset all progress?
                </p>
                <p className="mt-1 text-sm">
                  This removes {fmtNum(ticked)} ticked item{ticked === 1 ? "" : "s"}, {fmtNum(xp)} XP, your practice ratings and your activity history from this browser. It
                  can&apos;t be undone, so export first if you might want it back.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={doReset} className="inline-flex h-11 items-center rounded-xl bg-bad px-4 text-[15px] font-semibold text-white hover:brightness-95">
                    Yes, reset everything
                  </button>
                  <button
                    ref={cancelRef}
                    type="button"
                    onClick={closeConfirm}
                    className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-4 text-[15px] font-semibold text-fg transition-colors hover:bg-surface-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            {!hasProgress && !confirming && !resetMsg && <p className="mt-2 text-[13px] text-muted">Nothing to reset yet.</p>}
            <Status msg={resetMsg} />
          </div>
        </div>
      </section>
    </Card>
  );
}
