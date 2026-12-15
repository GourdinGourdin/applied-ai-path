"use client";
import { useSyncExternalStore } from "react";
import { ArrowRight, Printer } from "lucide-react";
import { brand } from "@/data/content";
import type { Course } from "@/data/types";
import { LogoMark } from "@/components/app-shell";
import { Button } from "@/components/ui";
import { fmtDate } from "@/lib/curriculum";
import { fmtNum } from "./helpers";

const CERT_ID = "course-certificate";

// When printing, show only the certificate (and the boxes that contain it), always in the
// paper palette so a dark-theme learner still gets a light page. rgb() values mirror the paper tokens.
const printCss = `@media print {
  @page { margin: 16mm; }
  html, body { background: white !important; }
  body *:not(:has(#${CERT_ID})):not(#${CERT_ID}):not(#${CERT_ID} *) { display: none !important; }
  body *:has(#${CERT_ID}) { position: static !important; padding: 0 !important; margin: 0 !important; display: block !important; max-width: none !important; }
  #${CERT_ID} {
    margin: 0 auto !important; width: 100% !important; max-width: 640px !important; box-shadow: none !important;
    --surface: rgb(255 251 243); --surface-2: rgb(239 231 215); --line: rgb(225 215 196); --line-strong: rgb(201 188 164);
    --fg: rgb(20 35 58); --muted: rgb(93 100 114); --accent: rgb(37 99 235); --accent-ink: rgb(255 255 255);
    color: var(--fg);
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
    break-inside: avoid;
  }
}`;

/*
 * The name printed on certificates: one value for every course, kept in its own localStorage key
 * (it is not progress, so export/import leaves it out). A tiny external store keeps it hydration-safe
 * and still works when storage is blocked.
 */
const NAME_KEY = "aap-cert-name";
const NAME_MAX = 60;
let certName: string | null = null;
const nameListeners = new Set<() => void>();

function readName() {
  if (certName === null) {
    try {
      certName = localStorage.getItem(NAME_KEY) ?? "";
    } catch {
      certName = "";
    }
  }
  return certName;
}

function writeName(value: string) {
  certName = value.slice(0, NAME_MAX);
  try {
    if (certName.trim()) localStorage.setItem(NAME_KEY, certName);
    else localStorage.removeItem(NAME_KEY);
  } catch {}
  nameListeners.forEach((l) => l());
}

function subscribeName(l: () => void) {
  nameListeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== NAME_KEY) return;
    certName = e.newValue ?? "";
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    nameListeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Shown once the self-test is fully ticked: a formal, printable record.
 * A personal record, not an accredited certificate.
 */
export function CompletionCard({ course, completedAt, xpEarned, next }: { course: Course; completedAt: number; xpEarned: number; next?: Course }) {
  const name = useSyncExternalStore(subscribeName, readName, () => "");
  const shownName = name.trim();
  const print = () => {
    try {
      window.print();
    } catch {
      // Printing can be blocked (some embedded browsers); nothing else to do.
    }
  };
  return (
    <section id={CERT_ID} aria-labelledby={`${CERT_ID}-title`} className="rounded-lg border-2 border-fg bg-surface p-1.5 text-fg shadow-card">
      <style>{printCss}</style>
      <div className="rounded-md border border-line-strong px-5 py-6 text-center">
        <div className="flex items-center justify-center gap-2 text-[15px] font-extrabold tracking-tight">
          <LogoMark size={24} />
          {brand.name}
        </div>
        <p className="eyebrow mt-5">Certificate of completion</p>
        {shownName ? (
          <>
            <p className="mt-3 text-sm text-muted">This records that</p>
            <p className="mt-1 text-lg leading-snug font-bold tracking-tight wrap-break-word">{shownName}</p>
            <p className="mt-1 text-sm text-muted">completed the course</p>
          </>
        ) : (
          <p className="mt-3 text-sm text-muted">This records that the course</p>
        )}
        <h2 id={`${CERT_ID}-title`} className="mt-1 text-xl leading-snug font-bold tracking-tight text-balance">
          {course.t}
        </h2>
        <p className="mt-1 text-sm text-muted">{shownName ? "and passed its chapter quizzes and final exam." : "was completed, with its chapter quizzes and final exam passed."}</p>

        <dl className="mt-5 grid grid-cols-2 divide-x divide-line border-y border-line py-3">
          <div className="px-2">
            <dt className="text-xs font-semibold text-muted">Completed on</dt>
            <dd className="mt-0.5 text-sm font-bold">{fmtDate(new Date(completedAt))}</dd>
          </div>
          <div className="px-2">
            <dt className="text-xs font-semibold text-muted">XP earned</dt>
            <dd className="mt-0.5 text-sm font-bold tabular-nums">{fmtNum(xpEarned)} XP</dd>
          </div>
        </dl>

        <p className="mt-4 text-[13px] leading-relaxed text-muted">
          <span className="font-semibold text-fg">Skills practised:</span> {course.skills.join(", ")}
        </p>

        <div className="mt-5 flex flex-col gap-2 text-left print:hidden">
          <label htmlFor={`${CERT_ID}-name`} className="text-xs font-semibold text-muted">
            Name on the certificate (optional)
          </label>
          <input
            id={`${CERT_ID}-name`}
            value={name}
            onChange={(e) => writeName(e.target.value)}
            maxLength={NAME_MAX}
            autoComplete="name"
            spellCheck={false}
            placeholder="Your name"
            className="h-10 w-full rounded-md border border-line bg-surface px-3 text-[15px] text-fg placeholder:text-muted hover:border-line-strong focus:border-fg"
          />
          <Button onClick={print} variant="dark" size="sm" className="mt-1 h-10 w-full">
            <Printer size={16} aria-hidden /> Print or save as PDF
          </Button>
          {next && (
            <Button href={`/courses/${next.slug}`} variant="ghost" size="sm" className="h-10 w-full">
              Next: {next.s} <ArrowRight size={16} aria-hidden />
            </Button>
          )}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">A personal, self-assessed record of progress on {brand.name}. Not an accredited certificate.</p>
      </div>
    </section>
  );
}
