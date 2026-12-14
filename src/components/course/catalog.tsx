"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Search, SearchX, X } from "lucide-react";
import type { Course, Level } from "@/data/types";
import { CourseCard } from "@/components/course-card";
import { Button, Card, Chip, cn } from "@/components/ui";
import { courseHours, courseProgress, courses } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";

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
  { value: "all", label: "All statuses" },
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

/** Write ?q= into the address bar without a navigation, keeping any other params and the hash. */
function writeQueryParam(q: string) {
  const url = new URL(window.location.href);
  if (q.trim()) url.searchParams.set("q", q);
  else url.searchParams.delete("q");
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

function Select<T extends string>({ id, label, value, options, onChange, className }: { id: string; label: string; value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="h-10 w-full cursor-pointer appearance-none rounded-md border border-line bg-surface pr-9 pl-3 text-[15px] font-medium text-fg hover:border-line-strong focus:border-fg"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden />
    </div>
  );
}

/**
 * The /courses catalog: level chips, search, status filter, sort and the course grid.
 * The search box reads and writes ?q= (the top-bar search lands here), so it sits in a
 * Suspense boundary to keep the page statically prerendered.
 */
export function CourseCatalog() {
  return (
    <Suspense fallback={<Catalog urlQ={null} />}>
      <CatalogWithParams />
    </Suspense>
  );
}

function CatalogWithParams() {
  const params = useSearchParams();
  return <Catalog urlQ={params.get("q") ?? ""} />;
}

/** urlQ is the ?q= value, or null when the URL isn't available yet (prerendered shell). */
function Catalog({ urlQ }: { urlQ: string | null }) {
  const s = useProgress();
  const [query, setQuery] = useState(urlQ ?? "");
  const [level, setLevel] = useState<LevelFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<Sort>("track");
  const searchRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Keep the box in sync with ?q=. Our own writes are debounced and remembered in
  // `written`, so only outside navigations (the top-bar search) replace what is typed.
  const [seenQ, setSeenQ] = useState(urlQ);
  const [written, setWritten] = useState(urlQ);
  if (urlQ !== seenQ) {
    setSeenQ(urlQ);
    if (urlQ !== null && urlQ !== written) {
      setQuery(urlQ);
      setWritten(urlQ);
    }
  }
  useEffect(() => () => clearTimeout(timer.current), []);

  const updateQuery = (v: string, now = false) => {
    setQuery(v);
    if (urlQ === null) return;
    clearTimeout(timer.current);
    const write = () => {
      const next = v.trim() ? v : "";
      setWritten(next);
      writeQueryParam(next);
    };
    if (now) write();
    else timer.current = setTimeout(write, 250);
  };

  const bg = s.prefs.bg;
  const terms = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const rows = useMemo(
    () =>
      index.map((entry, order) => {
        const c = entry.course;
        const p = courseProgress(c, s);
        const st: StatusFilter = p.finished ? "completed" : p.started ? "in-progress" : "not-started";
        return { course: c, order, progress: p, status: st, hours: courseHours(c, bg, s.prefs.track).total, match: match(entry, terms) };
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
    updateQuery("", true);
    setLevel("all");
    setStatus("all");
    searchRef.current?.focus();
  };

  return (
    <div>
      <div role="group" aria-label="Filter by level" className="flex flex-wrap gap-2">
        {levels.map((o) => (
          <Chip key={o.value} active={level === o.value} onClick={() => setLevel(o.value)} count={levelCounts[o.value] ?? 0}>
            {o.label}
          </Chip>
        ))}
      </div>

      <div className="mt-5 mb-5 flex flex-col gap-3 border-b border-line pb-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-h-10 flex-wrap items-center gap-x-3">
          <p className="text-[15px] text-muted" aria-live="polite">
            {filtered ? (
              <>
                <span className="font-bold text-fg tabular-nums">{results.length}</span> of {courses.length} courses
              </>
            ) : (
              <>
                <span className="font-bold text-fg tabular-nums">{courses.length}</span> courses
              </>
            )}
          </p>
          {filtered && (
            <button type="button" onClick={clear} className="inline-flex h-10 items-center gap-1 rounded-md px-2 text-[15px] font-semibold text-link underline-offset-4 hover:underline">
              <X size={15} aria-hidden /> Clear filters
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center xl:flex-nowrap">
          <div className="relative min-w-0 min-[400px]:col-span-2 sm:w-64 sm:flex-1 xl:flex-none">
            <label htmlFor="course-search" className="sr-only">
              Search courses
            </label>
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden />
            <input
              ref={searchRef}
              id="course-search"
              type="search"
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  updateQuery("", true);
                }
              }}
              placeholder="Search courses, skills, topics"
              autoComplete="off"
              className="h-10 w-full rounded-md border border-line bg-surface pr-10 pl-9 text-[15px] text-fg placeholder:text-muted hover:border-line-strong focus:border-fg [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  updateQuery("", true);
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute top-0 right-0 grid size-10 place-items-center rounded-md text-muted hover:text-fg"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <Select
            id="course-status"
            label="Filter by status"
            value={status}
            onChange={setStatus}
            options={statuses.map((o) => ({ value: o.value, label: `${o.label} (${statusCounts[o.value] ?? 0})` }))}
            className="sm:w-48"
          />
          <Select id="course-sort" label="Sort courses" value={sort} onChange={setSort} options={sorts} className="sm:w-44" />
        </div>
      </div>

      {results.length ? (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {results.map((r) => {
            const hint = terms.length && r.match ? matchHint(r.match) : null;
            return (
              <li key={r.course.id} className="flex min-w-0 flex-col gap-2">
                <CourseCard course={r.course} className="flex-1" />
                {hint && (
                  <p className="flex items-center gap-1.5 px-1 text-[13px] text-muted">
                    <Search size={13} aria-hidden /> {hint}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Card className="flex flex-col items-center px-6 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-lg bg-surface-2 text-muted">
            <SearchX size={24} aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold tracking-tight">No courses match</h2>
          <p className="mt-1 max-w-md text-[15px] text-muted">
            {query.trim() ? (
              <>
                Nothing matches <span className="font-semibold text-fg">&ldquo;{query.trim()}&rdquo;</span> with these filters. Try another word, or clear the filters to see all {courses.length} courses.
              </>
            ) : (
              <>No course fits this combination. Clear the filters to see all {courses.length} courses.</>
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
