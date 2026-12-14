"use client";
import { CircleCheck, CircleDashed, RotateCcw } from "lucide-react";
import { Card, ProgressRing, StatTile } from "@/components/ui";
import { XP, allQuestions } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";

/** Mastery summary across the whole question bank. */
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
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <Card className="flex items-center justify-between gap-2 p-4">
        <div className="min-w-0">
          <div className="text-sm text-muted">Mastery</div>
          <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{Math.round(pct * 100)}%</div>
          <div className="mt-0.5 text-[13px] text-muted tabular-nums">
            {know} of {total}
            <span className="hidden sm:inline"> questions</span>
          </div>
        </div>
        <ProgressRing value={pct} size={48} stroke={5} color="var(--ok)" className="shrink-0" />
      </Card>
      <StatTile icon={<CircleCheck size={16} className="text-green-700 dark:text-green-400" />} label="Mastered" value={<span className="tabular-nums">{know}</span>} sub={`${(ticked * XP.question).toLocaleString("en-US")} XP earned`} />
      <StatTile icon={<RotateCcw size={16} className="text-amber-700 dark:text-amber-400" />} label="To review" value={<span className="tabular-nums">{review}</span>} sub="Marked for review" />
      <StatTile icon={<CircleDashed size={16} />} label="Not seen" value={<span className="tabular-nums">{unseen}</span>} sub="Not rated yet" />
    </div>
  );
}
