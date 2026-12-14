import Link from "next/link";
import { ChevronRight, Route } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { courses } from "@/lib/curriculum";

/** Every course on the track as a catalog card, ending in a tile that opens the dated plan. */
export function TrackGrid() {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((c) => (
        <li key={c.id} className="min-w-0">
          <CourseCard course={c} />
        </li>
      ))}
      <li className="min-w-0">
        <Link
          href="/track"
          className="ink-lines group flex h-full min-h-56 flex-col rounded-lg bg-ink p-5 text-ink-fg transition-colors hover:bg-ink-2 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="eyebrow !text-ink-muted">Career track</span>
            <span className="grid size-10 place-items-center rounded-[28%] bg-ink-2 ring-1 ring-inset ring-white/10" aria-hidden>
              <Route size={20} />
            </span>
          </div>
          <span className="-mt-1 text-lg font-bold leading-snug tracking-tight">See the whole plan with dates</span>
          <span className="mt-2 text-[15px] leading-relaxed text-ink-muted">
            Set your background and weekly hours to get a start and finish date for every course, from setup to interviews.
          </span>
          <span className="mt-auto inline-flex items-center gap-1 pt-6 text-[15px] font-semibold underline-offset-4 group-hover:underline">
            Open the career track <ChevronRight size={16} aria-hidden />
          </span>
        </Link>
      </li>
    </ol>
  );
}
