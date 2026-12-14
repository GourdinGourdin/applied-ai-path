import Link from "next/link";
import { ArrowRight, Check, Clock, FolderGit2, Zap } from "lucide-react";
import { CourseIcon } from "@/components/course-icon";
import { Button, cn } from "@/components/ui";
import { courses } from "@/lib/curriculum";
import { facts, firstItem, hoursFor } from "./facts";

const MOBILE_ROWS = 6;

/** Dark hero band: headline, calls to action, key numbers and a preview of the track. */
export function Hero() {
  const stats = [
    { value: facts.courses, label: "courses, from setup to job offers" },
    { value: `${facts.hours.toLocaleString("en-US")} h`, label: "of guided work, with some coding experience" },
    { value: facts.projects, label: "portfolio projects to show employers" },
    { value: facts.questions, label: "interview questions with model answers" },
    { value: facts.resources, label: `curated resources, ${facts.freeResources} of them free` },
  ];
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#111318] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-48 -top-56 size-[720px] rounded-full bg-brand/15 blur-3xl" />
        <div className="absolute -bottom-64 -left-40 size-[520px] rounded-full bg-[#3B82F6]/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_70%_20%,black,transparent)]" />
      </div>

      <div className="mx-auto grid max-w-6xl gap-14 px-4 pb-14 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:items-center lg:gap-12 lg:px-8 lg:pb-20 lg:pt-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm font-medium text-white/80">
            <span className="size-2 rounded-full bg-brand" aria-hidden />
            Free career track · no account needed
          </p>
          <h1 id="hero-title" className="mt-6 text-[40px] font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-[64px]">
            Become an applied AI engineer. <span className="text-brand">Build your way there.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
            A project-based path from Python to job offers. Learn from hand-picked resources, practice with focused exercises, ship {facts.projects} portfolio projects and
            rehearse every interview round, with your progress tracked as you go.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/dashboard" size="lg">
              Start the track <ArrowRight size={18} />
            </Button>
            <Link
              href="/courses"
              className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-white/20 px-6 text-base font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/10"
            >
              Browse courses
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
            {["Free to use", "No sign-up", "Progress saved in your browser"].map((t) => (
              <li key={t} className="inline-flex items-center gap-2">
                <Check size={16} className="text-brand" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <TrackPreview />
      </div>

      <div className="border-t border-white/10">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:grid-cols-5 lg:px-8">
          {stats.map((s, i) => (
            <div key={s.label} className={cn("flex flex-col-reverse", i === stats.length - 1 && "col-span-2 sm:col-span-1")}>
              <dt className="mt-1 text-sm leading-snug text-white/60">{s.label}</dt>
              <dd className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** A product-style panel listing every course on the track, joined by a path line. */
function TrackPreview() {
  const hidden = courses.length - MOBILE_ROWS;
  return (
    <div className="relative mx-auto w-full max-w-[520px] lg:mr-0">
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-2 shadow-[0_40px_120px_-30px_rgba(0,0,0,.8)] backdrop-blur-sm">
        <div className="rounded-[20px] border border-white/10 bg-[#16181e]">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-white/50">Career track</p>
              <p className="truncate text-base font-semibold">Applied AI engineer</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/80">
              <Clock size={13} aria-hidden /> {facts.hours.toLocaleString("en-US")} h
            </span>
          </div>
          <div className="relative px-3 py-3">
            <span aria-hidden className="absolute bottom-7 left-[35px] top-7 w-0.5 rounded-full bg-linear-to-b from-brand via-white/15 to-white/5" />
            <ol className="relative" aria-label="Courses on the track">
              {courses.map((c, i) => (
                <li
                  key={c.id}
                  className={cn(
                    "relative items-center gap-3 rounded-xl px-2 py-1.5",
                    i === 0 ? "flex bg-white/[0.06] ring-1 ring-brand/40" : i < MOBILE_ROWS ? "flex" : "hidden sm:flex",
                  )}
                >
                  <CourseIcon course={c} size={32} className="ring-4 ring-[#16181e]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      <span className="text-white/40">{i}.</span> {c.s}
                    </p>
                    <p className="text-xs text-white/50">{c.level}</p>
                  </div>
                  {i === 0 ? (
                    <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-brand-ink">Start here</span>
                  ) : (
                    <span className="shrink-0 text-xs font-medium tabular-nums text-white/50">{hoursFor(c)} h</span>
                  )}
                </li>
              ))}
              {hidden > 0 && (
                <li className="relative flex items-center gap-3 px-2 py-1.5 sm:hidden">
                  <span aria-hidden className="grid size-8 place-items-center rounded-xl bg-white/10 text-xs font-semibold ring-4 ring-[#16181e]">
                    +{hidden}
                  </span>
                  <span className="text-sm text-white/60">{hidden} more courses, up to interviews and offers</span>
                </li>
              )}
            </ol>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-8 -left-4 hidden w-[300px] rounded-2xl border border-line bg-surface p-4 text-fg shadow-2xl sm:block lg:-left-14" aria-hidden>
        <p className="text-xs font-medium text-muted">Next up in course 0</p>
        <div className="mt-2 flex items-start gap-3">
          <span className="mt-0.5 size-5 shrink-0 rounded-md border-2 border-line" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug">{firstItem.title}</p>
            <p className="mt-0.5 truncate text-xs text-muted">
              {firstItem.source} · {firstItem.minutes} min
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-muted">+{firstItem.xp} XP</span>
        </div>
      </div>

      <div className="absolute -right-3 -top-5 hidden items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-sm font-semibold text-fg shadow-xl sm:inline-flex lg:-right-6" aria-hidden>
        <FolderGit2 size={16} className="text-muted" /> {facts.projects} portfolio projects
        <span className="mx-1 h-4 w-px bg-line" />
        <Zap size={16} className="text-yellow-500" /> XP for every step
      </div>
    </div>
  );
}
