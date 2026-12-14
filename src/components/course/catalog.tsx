"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ChevronDown, CirclePlay, Clock, Search, SearchX, Trophy, X } from "lucide-react";
import type { Course, Level } from "@/data/types";
import { CourseCard } from "@/components/course-card";
import { Button, Card, StatTile, cn } from "@/components/ui";
import { courseHours, courseProgress, courses, planCourses } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { bgLabel, fmtNum } from "./helpers";

type LevelFilter = "all" | Level;
type StatusFilter = "all" | "not-started" | "in-progress" | "completed";
type Sort = "track" | "shortest" | "xp";

const levels: { value: LevelFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Beginner", label: "Beginner" },
  { value: "Intermediate", label: "Intermediate" },
  { value: "Advanced", label: "Advanced" },
];
const statuses: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "not-started", label: "Not started" },
  { value: "in-progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];
const sorts: { value: Sort; label: string }[] = [
  { value: "track", label: "Track order" },
  { value: "shortest", label: "Shortest first" },
  { value: "xp", label: "Most XP" },
];

/** Lower-cased text per field, built once. */
const index = courses.map((c) => ({
  course: c,
  title: `${c.t} ${c.s} ${c.summary}`.toLowerCase(),
  skills: c.skills.map((x) => x.toLowerCase()),
  topics: c.topics.map((x) => x.toLowerCase()),
  resources: c.res.map((r) => `${r.t} ${r.s}`.toLowerCase()),
}));

type Match = { title: boolean; skills: number; topics: number; resources: number };

/** Every term must appear somewhere in the course. Returns where it matched, or null. */
function match(entry: (typeof index)[number], terms: string[]): Match | null {
  if (!terms.length) return { title: false, skills: 0, topics: 0, resources: 0 };
  const hit = (list: string[]) => list.filter((x) => terms.some((t) => x.includes(t))).length;
  const all = [entry.title, ...entry.skills, ...entry.topics, ...entry.resources];
  if (!terms.every((t) => all.some((x) => x.includes(t)))) return null;
  return { title: terms.some((t) => entry.title.includes(t)), skills: hit(entry.skills), topics: hit(entry.topics), resources: hit(entry.resources) };
}

function matchHint(m: Match) {
  const parts: string[] = [];
  if (m.title) parts.push("title");
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if (m.skills) parts.push(plural(m.skills, "skill", "skills"));
  if (m.topics) parts.push(plural(m.topics, "topic", "topics"));
  if (m.resources) parts.push(plural(m.resources, "resource", "resources"));
  return parts.length ? `Matches ${parts.join(", ")}` : null;
}

function ChipGroup<T extends string>({
  label,
  options,
  value,
  counts,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  counts: Record<string, number>;
  onChange: (v: T) => void;
}) {
  const id = `chips-${label.toLowerCase()}`;
  return (
    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <span id={id} className="shrink-0 text-sm font-semibold text-muted sm:w-14">
        {label}
      </span>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.value)}
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
                on ? "border-fg bg-fg text-bg" : "border-line bg-surface text-fg hover:border-fg/40 hover:bg-surface-2",
              )}
            >
              {o.label}
              <span className={cn("rounded-full px-1.5 text-xs tabular-nums", on ? "bg-bg/20" : "bg-surface-2 text-muted")}>{counts[o.value] ?? 0}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The /courses catalog: search, level and status filters, sort, and the course grid. */
export function CourseCatalog() {
  const s = useProgress();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<LevelFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<Sort>("track");
  const searchRef = useRef<HTMLInputElement>(null);

  const bg = s.prefs.bg;
  const terms = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const rows = useMemo(
    () =>
      index.map((entry, order) => {
        const c = entry.course;
        const p = courseProgress(c, s);
        const st: StatusFilter = p.finished ? "completed" : p.started ? "in-progress" : "not-started";
        return { course: c, order, progress: p, status: st, hours: courseHours(c, bg).total, match: match(entry, terms) };
      }),
    [s, bg, terms],
  );

  const bySearch = rows.filter((r) => r.match);
  const okLevel = (c: Course) => level === "all" || c.level === level;
  const okStatus = (st: StatusFilter) => status === "all" || st === status;

  const levelCounts: Record<string, number> = { all: 0 };
  const statusCounts: Record<string, number> = { all: 0 };
  for (const r of bySearch) {
    if (okStatus(r.status)) {
      levelCounts.all += 1;
      levelCounts[r.course.level] = (levelCounts[r.course.level] ?? 0) + 1;
    }
    if (okLevel(r.course)) {
      statusCounts.all += 1;
      statusCounts[r.status] = (statusCounts[r.status] ?? 0) + 1;
    }
  }

  const results = bySearch
    .filter((r) => okLevel(r.course) && okStatus(r.status))
    .sort((a, b) => {
      if (sort === "shortest") return a.hours - b.hours || a.order - b.order;
      if (sort === "xp") return b.progress.xpTotal - a.progress.xpTotal || a.order - b.order;
      return a.order - b.order;
    });

  const filtered = Boolean(query.trim()) || level !== "all" || status !== "all";
  const clear = () => {
    setQuery("");
    setLevel("all");
    setStatus("all");
    searchRef.current?.focus();
  };

  const completed = rows.filter((r) => r.status === "completed").length;
  const inProgress = rows.filter((r) => r.status === "in-progress").length;
  const plan = planCourses(s.prefs);
  const planHours = plan.reduce((a, c) => a + courseHours(c, bg).total, 0);

  return (
    <div>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StatTile icon={<Trophy size={16} />} label="Completed" value={`${completed} of ${courses.length}`} sub={completed ? "Courses finished" : "Finish a self-test to complete a course"} />
        <StatTile icon={<CirclePlay size={16} />} label="In progress" value={inProgress} sub={inProgress === 1 ? "Course started" : "Courses started"} />
        <Link
          href="/track"
          aria-label={`Track total: ${fmtNum(planHours)} hours for ${bgLabel[bg].toLowerCase()}. Change your background or pace on the career track.`}
          className="group block rounded-2xl"
        >
          <StatTile
            icon={<Clock size={16} />}
            label="Track total"
            value={`${fmtNum(planHours)} h`}
            sub={
              <>
                For {bgLabel[bg].toLowerCase()}
                {s.prefs.fast ? ", fast track" : ""} · <span className="font-semibold text-fg underline-offset-4 group-hover:underline">Change</span>
              </>
            }
            className="h-full transition-colors group-hover:border-fg/30"
          />
        </Link>
      </div>

      <Card className="p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="course-search" className="sr-only">
              Search courses
            </label>
            <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              ref={searchRef}
              id="course-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  setQuery("");
                }
              }}
              placeholder="Search courses, skills, topics or resources"
              autoComplete="off"
              className="h-11 w-full rounded-xl border border-line bg-bg pr-11 pl-10 text-[15px] placeholder:text-muted focus:border-fg [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute top-0 right-0 grid size-11 place-items-center rounded-xl text-muted hover:text-fg"
              >
                <X size={18} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="course-sort" className="shrink-0 text-sm font-semibold text-muted">
              Sort by
            </label>
            <div className="relative flex-1 sm:flex-none">
              <select
                id="course-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-line bg-surface pr-10 pl-3.5 text-[15px] font-medium hover:bg-surface-2 sm:w-44"
              >
                {sorts.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden />
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 lg:flex-row lg:flex-wrap lg:gap-x-8">
          <ChipGroup label="Level" options={levels} value={level} counts={levelCounts} onChange={setLevel} />
          <ChipGroup label="Status" options={statuses} value={status} counts={statusCounts} onChange={setStatus} />
        </div>
      </Card>

      <div className="mt-6 mb-4 flex min-h-11 flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          {filtered ? (
            <>
              Showing <span className="font-semibold text-fg">{results.length}</span> of {courses.length} courses
            </>
          ) : (
            <>
              All <span className="font-semibold text-fg">{courses.length}</span> courses, in track order
            </>
          )}
        </p>
        {filtered && results.length > 0 && (
          <Button variant="ghost" onClick={clear}>
            <X size={16} /> Clear filters
          </Button>
        )}
      </div>

      {results.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((r) => {
            const hint = terms.length && r.match ? matchHint(r.match) : null;
            return (
              <li key={r.course.id} className="flex flex-col gap-2">
                <CourseCard course={r.course} className="flex-1" />
                {hint && (
                  <p className="flex items-center gap-1.5 px-2 text-[13px] text-muted">
                    <Search size={13} aria-hidden /> {hint}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Card className="flex flex-col items-center border-dashed px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-muted">
            <SearchX size={26} aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold">No courses match</h2>
          <p className="mt-1 max-w-sm text-[15px] text-muted">
            {query.trim() ? (
              <>
                Nothing matches <span className="font-semibold text-fg">“{query.trim()}”</span> with these filters. Try another word, or clear the filters to see all {courses.length} courses.
              </>
            ) : (
              <>No course fits this combination yet. Clear the filters to see all {courses.length} courses.</>
            )}
          </p>
          <Button onClick={clear} className="mt-5">
            Clear filters
          </Button>
        </Card>
      )}
    </div>
  );
}
