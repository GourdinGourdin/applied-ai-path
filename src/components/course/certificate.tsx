"use client";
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

/**
 * Shown once the self-test is fully ticked: a formal, printable record.
 * A personal record, not an accredited certificate.
 */
export function CompletionCard({ course, completedAt, xpEarned, next }: { course: Course; completedAt: number; xpEarned: number; next?: Course }) {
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
        <p className="mt-3 text-sm text-muted">This records that the course</p>
        <h2 id={`${CERT_ID}-title`} className="mt-1 text-xl leading-snug font-bold tracking-tight text-balance">
          {course.t}
        </h2>
        <p className="mt-1 text-sm text-muted">was completed, with every line of its self-test ticked.</p>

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

        <div className="mt-5 flex flex-col gap-2 print:hidden">
          <Button onClick={print} variant="dark" size="sm" className="h-10 w-full">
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
