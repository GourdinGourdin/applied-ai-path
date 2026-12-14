"use client";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { ChevronDown, Search, SearchX, X } from "lucide-react";
import type { Course, Resource } from "@/data/types";
import { courseNumber, courses } from "@/data/courses";
import { counted, fmtH } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { CheckItem } from "@/components/check-item";
import { CourseIcon } from "@/components/course-icon";
import { Pill, SectionTitle } from "@/components/ui";
import { Segmented } from "@/components/track/segmented";

type Price = "all" | Resource["k"];
type Kind = "all" | "core" | "optional";

interface Row {
  id: string;
  r: Resource;
  c: Course;
  hay: string;
}

const allRows: Row[] = courses.flatMap((c) =>
  c.res.map((r, i) => ({ id: `${c.id}-r${i}`, r, c, hay: `${r.t} ${r.s} ${r.n ?? ""} ${c.s} ${c.t}`.toLowerCase() })),
);

const priceOptions: { value: Price; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Free", label: "Free" },
  { value: "Paid", label: "Paid" },
  { value: "Freemium", label: "Freemium" },
];
const kindOptions: { value: Kind; label: string }[] = [
  { value: "all", label: "All" },
  { value: "core", label: "Core" },
  { value: "optional", label: "Optional" },
];

const PAGE = 40;
const priceTone = (k: Resource["k"]) => (k === "Free" ? "ok" : k === "Paid" ? "dark" : "neutral");

/** Every resource from every course in one searchable, filterable list. Ticks share ids with the course pages. */
export function ResourceLibrary() {
  const s = useProgress();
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
      (kind === "all" || (kind === "core") === (x.r.c === 1)) &&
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
        title={<span id="library-title">Resource library</span>}
        subtitle="Every course, doc, video and book in the track. Ticks here are the same ticks as on the course pages."
      />

      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="min-w-0">
            <label htmlFor="lib-search" className="mb-2 block text-sm font-semibold">
              Search
            </label>
            <div className="relative">
              <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input
                id="lib-search"
                type="search"
                value={q}
                onChange={(e) => reset(setQ)(e.target.value)}
                placeholder="Title, source or topic, e.g. evals"
                autoComplete="off"
                className="h-11 w-full rounded-xl border border-line bg-bg pr-3 pl-11 text-[15px] placeholder:text-muted"
              />
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="lib-course" className="mb-2 block text-sm font-semibold">
              Course
            </label>
            <div className="relative">
              <select
                id="lib-course"
                value={course}
                onChange={(e) => reset(setCourse)(e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-line bg-bg pr-10 pl-3.5 text-[15px] text-fg"
              >
                <option value="all">All courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {courseNumber(c)}. {c.s}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
          <Segmented label="Price" value={price} options={priceOptions} onChange={reset(setPrice)} />
          <Segmented label="Type" value={kind} options={kindOptions} onChange={reset(setKind)} />
          {filtered && (
            <button type="button" onClick={clear} className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg sm:mb-1">
              <X size={16} aria-hidden /> Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 mb-3 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <p aria-live="polite" className="font-semibold">
          {list.length === allRows.length ? `${allRows.length} resources` : `${list.length} of ${allRows.length} resources`}
        </p>
        <p className="text-muted tabular-nums">
          {ticked} of {allRows.length} ticked
        </p>
      </div>

      {list.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
          <SearchX size={28} aria-hidden className="text-muted" />
          <p className="mt-3 font-semibold">No resources match those filters</p>
          <p className="mt-1 text-sm text-muted">Try fewer words or a different price or course.</p>
          <button type="button" onClick={clear} className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2">
            <X size={16} aria-hidden /> Clear filters
          </button>
        </div>
      ) : (
        <div className="xl:overflow-hidden xl:rounded-2xl xl:border xl:border-line xl:bg-surface">
          <div className="hidden grid-cols-[minmax(0,1fr)_11rem_6.5rem_3.5rem] gap-4 border-b border-line bg-surface-2/60 px-5 py-2.5 text-[13px] font-semibold text-muted xl:grid" aria-hidden>
            <span className="pl-9">Resource</span>
            <span>Course</span>
            <span>Price and type</span>
            <span className="text-right">Hours</span>
          </div>
          <ul className="grid gap-3 xl:gap-0 xl:divide-y xl:divide-line">
            {shown.map((x) => (
              <ResourceRow key={x.id} row={x} notNeeded={x.r.c === 1 && !counted(x.r, s.prefs.bg)} />
            ))}
          </ul>
        </div>
      )}

      {list.length > shown.length && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2">
            Show {Math.min(PAGE, list.length - shown.length)} more
          </button>
          <button type="button" onClick={() => setLimit(list.length)} className="inline-flex h-11 items-center rounded-xl px-4 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg">
            Show all {list.length}
          </button>
        </div>
      )}
    </section>
  );
}

function ResourceRow({ row: { id, r, c }, notNeeded }: { row: Row; notNeeded: boolean }) {
  const n = courseNumber(c);
  const courseLink = (
    <Link href={`/courses/${c.slug}`} className="group inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium" title={c.t}>
      <CourseIcon course={c} size={24} />
      <span className="min-w-0 underline-offset-4 group-hover:underline">
        <span className="sr-only">Course {n}: </span>
        {c.s}
      </span>
    </Link>
  );
  const pricePill = <Pill tone={priceTone(r.k)}>{r.k}</Pill>;
  const typePill = <Pill tone={r.c ? "brand" : "outline"}>{r.c ? "Core" : "Optional"}</Pill>;

  return (
    <li className="rounded-2xl border border-line bg-surface px-4 pb-2 xl:grid xl:grid-cols-[minmax(0,1fr)_11rem_6.5rem_3.5rem] xl:items-start xl:gap-4 xl:rounded-none xl:border-0 xl:bg-transparent xl:px-5 xl:pb-0">
      <CheckItem
        id={id}
        label={r.t}
        href={r.u}
        meta={
          <>
            {r.s}
            {notNeeded && <span className="text-fg/70"> · Not needed at your level</span>}
          </>
        }
        note={r.n ? <span className="text-muted">{r.n}</span> : undefined}
      />
      {/* Mobile and tablet: details as a wrap row under the item */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-9 xl:hidden">
        {courseLink}
        <span className="inline-flex flex-wrap items-center gap-1.5">
          {pricePill}
          {typePill}
          <span className="text-[13px] font-medium text-muted tabular-nums">{fmtH(r.h)} h</span>
        </span>
      </div>
      {/* Desktop: table columns */}
      <div className="hidden xl:block xl:pt-1">{courseLink}</div>
      <div className="hidden xl:flex xl:flex-col xl:items-start xl:gap-1 xl:pt-3">
        {pricePill}
        {typePill}
      </div>
      <div className="hidden text-right text-sm font-medium text-muted tabular-nums xl:block xl:pt-3">{fmtH(r.h)} h</div>
    </li>
  );
}
