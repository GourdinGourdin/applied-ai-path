"use client";
import { ArrowRight, Award, Printer } from "lucide-react";
import { brand } from "@/data/content";
import type { Course } from "@/data/types";
import { Button } from "@/components/ui";
import { fmtDate } from "@/lib/curriculum";
import { fmtNum, tint } from "./helpers";

const CERT_ID = "course-certificate";

// When printing, show only the certificate (and the boxes that contain it), in light colours.
const printCss = `@media print {
  @page { margin: 16mm; }
  html, body { background: #fff !important; }
  body *:not(:has(#${CERT_ID})):not(#${CERT_ID}):not(#${CERT_ID} *) { display: none !important; }
  #${CERT_ID} {
    margin: 0 !important;
    --bg: #ffffff; --surface: #ffffff; --surface-2: #f0f1f4; --line: #e2e4e9; --fg: #111318; --muted: #5b616e;
    color: var(--fg);
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
    break-inside: avoid;
  }
}`;

/** Shown once the self-test is fully ticked. A personal record, not an accredited certificate. */
export function CompletionCard({ course, completedAt, xpEarned, next }: { course: Course; completedAt: number; xpEarned: number; next?: Course }) {
  const print = () => {
    try {
      window.print();
    } catch {
      // Printing can be blocked (some embedded browsers); nothing else to do.
    }
  };
  return (
    <section
      id={CERT_ID}
      aria-labelledby={`${CERT_ID}-title`}
      className="relative overflow-hidden rounded-2xl border-2 p-6 sm:p-8"
      style={{ borderColor: course.color, background: tint(course, 8) }}
    >
      <style>{printCss}</style>
      <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full opacity-25" style={{ background: course.color }} aria-hidden />
      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-bold tracking-tight">{brand.name}</span>
          <span className="grid size-12 place-items-center rounded-full text-white" style={{ background: course.color }} aria-hidden>
            <Award size={24} />
          </span>
        </div>
        <p className="mt-6 text-sm font-semibold text-muted">Course completed</p>
        <h2 id={`${CERT_ID}-title`} className="mt-1 text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
          {course.t}
        </h2>
        <p className="mt-2 max-w-xl text-[15px] text-muted">You ticked every line of this course&apos;s self-test. That is the bar for moving on: well done.</p>

        <dl className="mt-6 grid grid-cols-2 gap-4 sm:max-w-md">
          <div>
            <dt className="text-[13px] text-muted">Completed on</dt>
            <dd className="mt-0.5 font-bold">{fmtDate(new Date(completedAt))}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">XP earned</dt>
            <dd className="mt-0.5 font-bold tabular-nums">{fmtNum(xpEarned)} XP</dd>
          </div>
        </dl>

        <div className="mt-6">
          <p className="text-[13px] text-muted">Skills practised</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {course.skills.map((sk) => (
              <li key={sk} className="rounded-full border border-line bg-surface px-3 py-1 text-[13px] font-medium">
                {sk}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 flex flex-wrap gap-2 print:hidden">
          <Button onClick={print} variant="dark">
            <Printer size={16} aria-hidden /> Print or save as PDF
          </Button>
          {next && (
            <Button href={`/courses/${next.slug}`} variant="secondary">
              Next: {next.s} <ArrowRight size={16} aria-hidden />
            </Button>
          )}
        </div>
        <p className="mt-5 text-xs text-muted">A personal, self-assessed record of your progress on {brand.name}. It is not an accredited certificate.</p>
      </div>
    </section>
  );
}
