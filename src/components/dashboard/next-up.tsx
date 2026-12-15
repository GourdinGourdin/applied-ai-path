"use client";
import { ListChecks } from "lucide-react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { nextUp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { CheckItem } from "@/components/check-item";
import { Card, SectionTitle, TextLink } from "@/components/ui";
import { fmtDuration, kindLabel, pad2, resourceFor } from "./bits";

/** The next five unticked items of the current course, completed by the course player. */
export function NextUp({ s, course }: { s: ProgressState; course?: Course }) {
  const items = nextUp(s, 5);
  return (
    <section aria-labelledby="next-title">
      <SectionTitle
        icon={<ListChecks size={22} className="text-muted" aria-hidden />}
        title={<span id="next-title">Next up</span>}
        subtitle={course ? `From course ${pad2(courseNumber(course))}: ${course.t}` : "Nothing left on the track"}
        action={
          course && (
            <TextLink href={`/courses/${course.slug}/learn`} className="min-h-10">
              Open lessons <span aria-hidden>›</span>
            </TextLink>
          )
        }
      />
      <Card>
        {items.length > 0 ? (
          <>
            <div className="divide-y divide-line px-4 sm:px-5">
              {items.map((it) => {
                const r = it.kind === "resource" ? resourceFor(it.id) : undefined;
                const meta = r ? `${kindLabel[it.kind]} · ${r.s} · ${fmtDuration(r.h)} · ${r.k}` : kindLabel[it.kind];
                return <CheckItem key={it.id} id={it.id} label={it.label} href={r?.u} meta={meta} />;
              })}
            </div>
            <p className="border-t border-line px-4 py-3 text-[13px] text-muted sm:px-5">These complete when you pass the chapter quiz or the site verifies your project.</p>
          </>
        ) : (
          <div className="p-5">
            <p className="font-semibold">You&apos;ve completed every course.</p>
            <p className="mt-1 text-[15px] text-muted">Keep your interview answers fresh: rate yourself on the question bank until you know every one.</p>
            <TextLink href="/practice" className="mt-2 min-h-10">
              Go to interview practice <span aria-hidden>›</span>
            </TextLink>
          </div>
        )}
      </Card>
    </section>
  );
}
