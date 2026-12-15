"use client";
import Link from "next/link";
import { useDeferredValue, useState, type ReactNode } from "react";
import { ChevronDown, LibraryBig, Search, SearchX, X } from "lucide-react";
import type { Background, Course, Resource, Track } from "@/data/types";
import { courseNumber, courses } from "@/data/courses";
import { TRACKS, countedIn, fmtH, inTrack } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { CheckItem } from "@/components/check-item";
import { CourseIcon } from "@/components/course-icon";
import { Card, Pill, SectionTitle, cn } from "@/components/ui";

type Price = "all" | Resource["k"];
type Kind = "all" | "core" | "optional";

interface Row {
  id: string;
  r: Resource;
  c: Course;
  /** index in c.res */
  i: number;
  hay: string;
  /** Shown on the full program's course pages at all (sprint-only additions are not). */
  inFull: boolean;
  /** Part of what each track asks you to work through: the sprint cut, or the full program's core. */
  core: Record<Track, boolean>;
}

const isCore = (c: Course, i: number, track: Track) => inTrack(c, "resource", i, track) && (track === "sprint" && c.sprint ? true : c.res[i].c === 1);

const allRows: Row[] = courses.flatMap((c) =>
  c.res.map((r, i) => ({
    id: `${c.id}-r${i}`,
    r,
    c,
    i,
    hay: `${r.t} ${r.s} ${r.k} ${r.n ?? ""} ${c.s} ${c.t}`.toLowerCase(),
    inFull: inTrack(c, "resource", i, "full"),
    core: { sprint: isCore(c, i, "sprint"), full: isCore(c, i, "full") },
  })),
);

const priceOptions: { value: Price; label: string }[] = [
  { value: "all", label: "Any price" },
  { value: "Free", label: "Free" },
  { value: "Freemium", label: "Freemium" },
  { value: "Paid", label: "Paid" },
];
/** "core" and "optional" follow the learner's track: what the track asks for, and everything else. */
const kindOptions: Record<Track, { value: Kind; label: string }[]> = {
  sprint: [
    { value: "all", label: "All resources" },
    { value: "core", label: "In the sprint" },
    { value: "optional", label: "Full program only" },
  ],
  full: [
    { value: "all", label: "Core and optional" },
    { value: "core", label: "Core only" },
    { value: "optional", label: "Optional only" },
  ],
};

const kindLabel = (x: Row, track: Track) =>
  track === "sprint" ? (x.core.sprint ? "In the sprint" : TRACKS.full.name) : x.core.full ? "Core" : x.inFull ? "Optional" : "Sprint only";

const PAGE = 40;
const priceTone = (k: Resource["k"]) => (k === "Free" ? "ok" : k === "Paid" ? "outline" : "neutral");
const nn = (n: number) => String(n).padStart(2, "0");

const fieldCls = "h-10 w-full rounded-md border border-line-strong bg-surface text-[15px] text-fg";
const labelCls = "mb-1.5 block text-[13px] font-semibold text-muted";

function Select({ id, label, value, onChange, children }: { id: string; label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(fieldCls, "appearance-none truncate pr-9 pl-3")}>
          {children}
        </select>
        <ChevronDown size={16} aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}

/** Every resource from every course in one searchable, filterable table. Ticks share ids with the course pages. */
export function ResourceLibrary() {
  const s = useProgress();
  const track = s.prefs.track;
  const [q, setQ] = useState("");
  const [price, setPrice] = useState<Price>("all");
  const [kind, setKind] = useState<Kind>("all");
  const [course, setCourse] = useState("all");
  const [limit, setLimit] = useState(PAGE);
  const dq = useDeferredValue(q);

  const terms = dq.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = allRows.filter(
    (x) =>
      (price === "all" || x.r.k === price) &&
      (kind === "all" || (kind === "core") === x.core[track]) &&
      (course === "all" || x.c.id === course) &&
      terms.every((t) => x.hay.includes(t)),
  );
  const shown = list.slice(0, limit);
  const ticked = allRows.filter((x) => s.done[x.id]).length;
  const filtered = q !== "" || price !== "all" || kind !== "all" || course !== "all";

  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setLimit(PAGE);
  };
  const clear = () => {
    setQ("");
    setPrice("all");
    setKind("all");
    setCourse("all");
    setLimit(PAGE);
  };

  return (
    <section id="library" aria-labelledby="library-title" className="scroll-mt-24">
      <SectionTitle
        icon={<LibraryBig size={20} aria-hidden className="text-muted" />}
        title={<span id="library-title">Resource library</span>}
        subtitle="Every course, doc, video and book in the track. They complete by themselves as you pass the chapter quizzes."
      />

      <Card>
        {/* Toolbar */}
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-3 sm:p-5 xl:grid-cols-[minmax(0,1fr)_13rem_9.5rem_10.5rem]">
          <div className="min-w-0 sm:col-span-3 xl:col-span-1">
            <label htmlFor="lib-search" className={labelCls}>
              Search
            </label>
            <div className="relative">
              <Search size={17} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
              <input
                id="lib-search"
                type="search"
                value={q}
                onChange={(e) => reset(setQ)(e.target.value)}
                placeholder="Title, source or topic, e.g. evals"
                autoComplete="off"
                className={cn(fieldCls, "pr-3 pl-9 placeholder:text-muted")}
              />
            </div>
          </div>
          <Select id="lib-course" label="Course" value={course} onChange={reset(setCourse)}>
            <option value="all">All courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {nn(courseNumber(c))} · {c.s}
              </option>
            ))}
          </Select>
          <Select id="lib-price" label="Price" value={price} onChange={(v) => reset(setPrice)(v as Price)}>
            {priceOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Select id="lib-kind" label="Type" value={kind} onChange={(v) => reset(setKind)(v as Kind)}>
            {kindOptions[track].map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>

        {/* Result count */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-sm sm:px-5">
          <p aria-live="polite" className="font-semibold">
            {list.length === allRows.length ? `${allRows.length} resources` : `${list.length} of ${allRows.length} resources`}
          </p>
          <div className="flex items-center gap-3">
            <span className="text-muted tabular-nums">
              {ticked} of {allRows.length} completed
            </span>
            {filtered && (
              <button type="button" onClick={clear} className="inline-flex h-10 items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg">
                <X size={15} aria-hidden /> Clear filters
              </button>
            )}
          </div>
        </div>

        {list.length === 0 ? (
          <div className="grid place-items-center border-t border-line px-6 py-14 text-center">
            <SearchX size={26} aria-hidden className="text-muted" />
            <p className="mt-3 font-semibold">No resources match those filters</p>
            <p className="mt-1 text-sm text-muted">Try fewer words or a different price or course.</p>
            <button type="button" onClick={clear} className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-md border border-line-strong px-4 text-sm font-semibold hover:bg-surface-2">
              <X size={15} aria-hidden /> Clear filters
            </button>
          </div>
        ) : (
          <>
            {/* md and up: table */}
            <table className="hidden w-full table-fixed border-t border-line text-left md:table">
              <colgroup>
                <col />
                <col className="w-44 lg:w-48" />
                <col className="w-28" />
                <col className="w-20" />
              </colgroup>
              <thead className="border-b border-line bg-surface-2">
                <tr>
                  <th scope="col" className="eyebrow px-5 py-2.5 text-left">
                    Resource
                  </th>
                  <th scope="col" className="eyebrow px-3 py-2.5 text-left">
                    Course
                  </th>
                  <th scope="col" className="eyebrow px-3 py-2.5 text-left">
                    Price
                  </th>
                  <th scope="col" className="eyebrow px-5 py-2.5 text-right">
                    Hours
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((x) => (
                  <TableRow key={x.id} row={x} meta={itemMeta(x, track, s.prefs.bg)} />
                ))}
              </tbody>
            </table>

            {/* Mobile: cards */}
            <ul className="divide-y divide-line border-t border-line md:hidden">
              {shown.map((x) => (
                <CardRow key={x.id} row={x} meta={itemMeta(x, track, s.prefs.bg)} />
              ))}
            </ul>
          </>
        )}

        {list.length > shown.length && (
          <div className="flex flex-wrap justify-center gap-2 border-t border-line p-4">
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="inline-flex h-10 items-center rounded-md border border-line-strong px-4 text-sm font-semibold hover:bg-surface-2">
              Show {Math.min(PAGE, list.length - shown.length)} more
            </button>
            <button type="button" onClick={() => setLimit(list.length)} className="inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg">
              Show all {list.length}
            </button>
          </div>
        )}
      </Card>
    </section>
  );
}

function CourseLink({ c }: { c: Course }) {
  return (
    <Link href={`/courses/${c.slug}`} className="group inline-flex min-h-10 max-w-full items-center gap-2 rounded-md text-sm font-medium" title={c.t}>
      <CourseIcon course={c} size={22} />
      <span className="min-w-0 truncate underline-offset-4 group-hover:underline">
        <span className="sr-only">Course {nn(courseNumber(c))}: </span>
        {c.s}
      </span>
    </Link>
  );
}

function itemMeta(x: Row, track: Track, bg: Background) {
  const core = x.core[track];
  return (
    <>
      {x.r.s}
      <span className={core ? "font-semibold text-fg" : undefined}> · {kindLabel(x, track)}</span>
      {core && !countedIn(x.c, x.i, bg, track) && <span> · Not needed at your level</span>}
    </>
  );
}

function TableRow({ row: { id, r, c }, meta }: { row: Row; meta: ReactNode }) {
  return (
    <tr className="align-top">
      <td className="px-5">
        <CheckItem id={id} label={r.t} href={r.u} meta={meta} note={r.n ? <span className="text-muted">{r.n}</span> : undefined} />
      </td>
      <td className="px-3 pt-1.5">
        <CourseLink c={c} />
      </td>
      <td className="px-3 pt-3.5">
        <Pill tone={priceTone(r.k)}>{r.k}</Pill>
      </td>
      <td className="px-5 pt-3.5 text-right text-sm font-medium text-muted tabular-nums">{fmtH(r.h)} h</td>
    </tr>
  );
}

function CardRow({ row: { id, r, c }, meta }: { row: Row; meta: ReactNode }) {
  return (
    <li className="px-4 pb-2">
      <CheckItem id={id} label={r.t} href={r.u} meta={meta} note={r.n ? <span className="text-muted">{r.n}</span> : undefined} />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-9">
        <CourseLink c={c} />
        <Pill tone={priceTone(r.k)}>{r.k}</Pill>
        <span className="text-[13px] font-medium text-muted tabular-nums">{fmtH(r.h)} h</span>
      </div>
    </li>
  );
}
