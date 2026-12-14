"use client";
import type { ReactNode } from "react";
import { CircleCheck, CircleDashed, RotateCcw, Target } from "lucide-react";
import { Card, ProgressBar } from "@/components/ui";
import { XP, allQuestions } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";

function Stat({ icon, label, value, children }: { icon: ReactNode; label: string; value: ReactNode; children?: ReactNode }) {
  return (
    <div className="min-w-0 bg-surface p-4 sm:p-5">
      <dt className="eyebrow flex items-center gap-1.5">
        {icon}
        {label}
      </dt>
      <dd className="mt-2 text-[26px] leading-none font-bold tracking-tight tabular-nums">{value}</dd>
      {children && <dd className="mt-2 text-[13px] text-muted tabular-nums">{children}</dd>}
    </div>
  );
}

/** Mastery summary across the whole question bank: one card, four columns split by 1px dividers. */
export function PracticeStats() {
  const s = useProgress();
  const total = allQuestions.length;
  let know = 0;
  let review = 0;
  let ticked = 0;
  for (const q of allQuestions) {
    const r = s.practice[q.id];
    if (r === "know") know += 1;
    else if (r === "review") review += 1;
    if (s.done[q.id]) ticked += 1;
  }
  const unseen = total - know - review;
  const pct = total ? know / total : 0;

  return (
    <Card className="overflow-hidden">
      <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
        <Stat icon={<CircleCheck size={14} aria-hidden className="text-ok" />} label="Mastered" value={know}>
          {(ticked * XP.question).toLocaleString("en-US")} XP earned
        </Stat>
        <Stat icon={<RotateCcw size={14} aria-hidden className="text-warn" />} label="To review" value={review}>
          Marked for another pass
        </Stat>
        <Stat icon={<CircleDashed size={14} aria-hidden />} label="Not seen" value={unseen}>
          Not rated yet
        </Stat>
        <Stat icon={<Target size={14} aria-hidden />} label="Mastery" value={`${Math.round(pct * 100)}%`}>
          <div className="flex items-center gap-2">
            <ProgressBar value={pct} height={6} className="flex-1" color={pct >= 1 ? "var(--ok)" : undefined} />
            <span className="shrink-0">
              {know}/{total}
            </span>
          </div>
        </Stat>
      </dl>
    </Card>
  );
}
