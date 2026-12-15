"use client";
import { useId, useState, type FormEvent } from "react";
import { AlertTriangle, Check, ExternalLink, LoaderCircle, ScanSearch } from "lucide-react";
import type { Course } from "@/data/types";
import { Button, cn } from "@/components/ui";
import { XP, inTrack } from "@/lib/curriculum";
import { completeItems } from "@/lib/player";
import { useProgress } from "@/lib/progress";
import { RepoError, parseRepo, readRepo } from "@/lib/repo/github";
import { RULES, checkRepo } from "@/lib/repo/rules";
import { repoActions, useLinkedRepos } from "@/lib/repo/store";

/**
 * Link a public GitHub repository and have the site check each acceptance criterion against it.
 * Criteria that pass are completed and earn their XP; they stay completed if a later check fails.
 */
export function RepoCheck({ course }: { course: Course }) {
  const s = useProgress();
  const saved = useLinkedRepos()[course.id];
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const uid = useId();
  const url = draft ?? saved?.url ?? "";
  const criteria = (course.proj?.a ?? []).flatMap((label, i) => (inTrack(course, "project", i, s.prefs.track) ? [{ id: `${course.id}-a${i}`, label }] : []));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setStatus("");
    const ref = parseRepo(url);
    if (!ref) {
      setError("Enter a GitHub repository, for example github.com/you/notes-api.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const snap = await readRepo(ref);
      const ids = criteria.map((c) => c.id);
      const report = await checkRepo(snap, ids);
      repoActions.save(course.id, { url: url.trim(), checkedAt: Date.now(), sha: snap.sha, report });
      setDraft(null);
      const fresh = completeItems(report.passed, s);
      setStatus(`${report.passed.length} of ${ids.length} criteria verified${fresh.length ? `. You earned ${fresh.length * XP.project} XP` : ""}.`);
    } catch (err) {
      setError(err instanceof RepoError ? err.message : "Something went wrong while checking. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const report = saved?.report;
  return (
    <div className="py-4">
      <form onSubmit={submit} noValidate>
        <label htmlFor={`${uid}-url`} className="text-sm font-semibold">
          Your public GitHub repository
        </label>
        <div className="mt-1.5 flex flex-wrap gap-2">
          <input
            id={`${uid}-url`}
            type="text"
            inputMode="url"
            value={url}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="github.com/you/your-project"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${uid}-msg`}
            className="h-10 min-w-0 flex-1 basis-56 rounded-md border border-line-strong bg-surface px-3 text-[15px] placeholder:text-muted"
          />
          <Button type="submit" size="sm" className="h-10" disabled={busy}>
            {busy ? <LoaderCircle size={16} aria-hidden className="animate-spin motion-reduce:animate-none" /> : <ScanSearch size={16} aria-hidden />}
            {busy ? "Checking…" : report ? "Check again" : "Check my project"}
          </Button>
        </div>
        <div id={`${uid}-msg`} aria-live="polite" className="mt-2 text-sm">
          {error ? (
            <p className="font-semibold text-bad">{error}</p>
          ) : busy ? (
            <p className="text-muted">Reading your code, GitHub test results and live links. This can take up to a minute if your app is asleep.</p>
          ) : status ? (
            <p className="font-semibold">{status}</p>
          ) : saved?.checkedAt ? (
            <p className="text-muted">
              Last checked {new Date(saved.checkedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              {saved.sha && <> at commit {saved.sha.slice(0, 7)}</>}.
            </p>
          ) : (
            <p className="text-muted">The site reads your repository and completes each criterion it can verify. To check one folder, link to that folder.</p>
          )}
        </div>
      </form>

      {report?.warnings.map((w) => (
        <p key={w} className="mt-3 flex items-start gap-2 rounded-md border border-line-strong bg-surface p-3 text-sm">
          <AlertTriangle size={16} aria-hidden className="mt-0.5 shrink-0 text-bad" /> <span className="min-w-0 wrap-break-word">{w}</span>
        </p>
      ))}

      <ul className="mt-3 divide-y divide-line" aria-label={`Acceptance criteria: ${course.proj?.t}`}>
        {criteria.map((c) => {
          const done = Boolean(s.done[c.id]);
          const results = report?.criteria[c.id];
          const checks = results ?? (RULES[c.id] ?? []).map((k) => ({ label: k.label, fix: k.fix, ok: false, evidence: undefined }));
          return (
            <li key={c.id} className="py-3">
              <div className="flex items-start gap-3">
                <span aria-hidden className={cn("mt-px grid size-6 shrink-0 place-items-center rounded-full border-2", done ? "border-ok bg-ok text-surface" : "border-dashed border-line-strong bg-surface")}>
                  {done && <Check size={15} strokeWidth={3} />}
                </span>
                <p className="min-w-0 flex-1 font-semibold wrap-break-word">
                  <span className="sr-only">{done ? "Completed: " : "Not completed yet: "}</span>
                  {c.label}
                </p>
                <span className={cn("mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-xs font-bold tabular-nums", done ? "bg-ok-soft text-ok" : "bg-surface-3 text-muted")}>+{XP.project} XP</span>
              </div>
              <ul className="mt-2 space-y-2 pl-9 text-sm">
                {checks.map((k) => (
                  <li key={k.label} className="flex items-start gap-2">
                    <span aria-hidden className={cn("mt-1 grid size-4 shrink-0 place-items-center rounded-full", k.ok ? "bg-ok text-surface" : "border border-line-strong")}>
                      {k.ok && <Check size={11} strokeWidth={3.5} />}
                    </span>
                    <span className="min-w-0 wrap-break-word">
                      {results && <span className="sr-only">{k.ok ? "Found: " : "Missing: "}</span>}
                      <span className={cn(results && !k.ok && "font-semibold")}>{k.label}</span>
                      {k.evidence &&
                        (k.evidence.url ? (
                          <a href={k.evidence.url} target="_blank" rel="noopener noreferrer" className="ml-1.5 font-semibold break-all text-link underline-offset-4 hover:underline">
                            {k.evidence.text}
                            <ExternalLink size={12} aria-hidden className="ml-1 inline" />
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        ) : (
                          <span className="ml-1.5 text-muted">{k.evidence.text}</span>
                        ))}
                      {!k.ok && <span className="block text-muted">{k.fix}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
