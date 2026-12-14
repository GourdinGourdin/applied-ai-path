"use client";
import Link from "next/link";
import { ArrowRight, Briefcase } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { courses } from "@/lib/curriculum";

/** Every course on the track as a compact card, ending in a tile that points at the job hunt. */
export function TrackGrid() {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {courses.map((c) => (
        <li key={c.id}>
          <CourseCard course={c} compact />
        </li>
      ))}
      <li>
        <Link
          href="/track"
          className="group flex h-full min-h-56 flex-col justify-between rounded-2xl bg-[#111318] p-5 text-white ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,.5)]"
        >
          <span className="grid size-11 place-items-center rounded-xl bg-brand text-brand-ink" aria-hidden>
            <Briefcase size={22} />
          </span>
          <span>
            <span className="block text-lg font-bold leading-snug tracking-tight">Then: apply with a portfolio</span>
            <span className="mt-1.5 block text-[15px] text-white/70">See the whole plan with dates for your pace and background.</span>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand underline-offset-4 group-hover:underline">
              Open the career track <ArrowRight size={14} aria-hidden />
            </span>
          </span>
        </Link>
      </li>
    </ol>
  );
}
