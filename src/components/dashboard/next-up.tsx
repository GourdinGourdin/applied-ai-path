"use client";
import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import type { Course } from "@/data/types";
import { courseNumber } from "@/data/courses";
import { nextUp } from "@/lib/curriculum";
import type { ProgressState } from "@/lib/progress";
import { CheckItem } from "@/components/check-item";
import { Card } from "@/components/ui";
import { CardHead, fmtDuration, kindLabel, resourceFor, textLink } from "./bits";

/** The next five unticked items of the current course, tickable in place. */
export function NextUp({ s, course }: { s: ProgressState; course?: Course }) {
  const items = nextUp(s, 5);
  return (
    <Card className="h-full p-6">
      <section aria-labelledby="next-title">
        <CardHead
          id="next-title"
          title="Next up"
          sub={course ? `From course ${courseNumber(course)}: ${course.t}` : "Nothing left on the track"}
          action={
            course && (
              <Link href={`/courses/${course.slug}`} className={textLink}>
                Open course <ArrowRight size={14} aria-hidden />
              </Link>
            )
          }
        />
        {items.length > 0 ? (
          <>
            <div className="mt-2 divide-y divide-line">
              {items.map((it) => {
                const r = it.kind === "resource" ? resourceFor(it.id) : undefined;
                const meta = r ? `${kindLabel[it.kind]} · ${r.s} · ${fmtDuration(r.h)} · ${r.k}` : kindLabel[it.kind];
                return <CheckItem key={it.id} id={it.id} label={it.label} href={r?.u} meta={meta} />;
              })}
            </div>
            <p className="mt-3 border-t border-line pt-3 text-[13px] text-muted">Tick an item when you finish it to earn its XP. Resources open in a new tab.</p>
          </>
        ) : (
          <div className="mt-6 rounded-xl bg-surface-2 p-5">
            <p className="font-semibold">You&apos;ve ticked off every course.</p>
            <p className="mt-1 text-[15px] text-muted">Keep your interview answers fresh: rate yourself on the question bank until you know every one.</p>
            <Link href="/practice" className={textLink}>
              <MessageSquare size={14} aria-hidden /> Go to interview practice
            </Link>
          </div>
        )}
      </section>
    </Card>
  );
}
