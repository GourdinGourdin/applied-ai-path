import { BookOpen, ChevronRight, CircleCheck, KeyRound, Users } from "lucide-react";
import { courses } from "@/data/courses";
import { budget } from "@/data/raw";
import type { Course, Resource } from "@/data/types";
import { TRACKS, inTrack } from "@/lib/curriculum";
import { TextLink } from "@/components/ui";

const isCoreBook = (t: string) => /^AI Engineering\b/.test(t);

/** "Do you need a bootcamp?" Every number is computed from the curriculum and budget data. */
export function BootcampVerdict() {
  // The full program's core. Resources added only for the sprint are not part of it.
  const isFullCore = (c: Course, r: Resource, i: number) => r.c === 1 && inTrack(c, "resource", i, "full");
  const core = courses.flatMap((c) => c.res.filter((r, i) => isFullCore(c, r, i)));
  const coreFree = core.filter((r) => r.k === "Free").length;
  const corePaid = core.filter((r) => r.k === "Paid");
  const bookChapters = corePaid.filter((r) => isCoreBook(r.t)).length;
  const bookCourses = courses.filter((c) => c.res.some((r, i) => isFullCore(c, r, i) && isCoreBook(r.t))).length;
  const sprint = courses.flatMap((c) => c.res.filter((r, i) => inTrack(c, "resource", i, "sprint") && (c.sprint ? true : r.c === 1)));
  const sprintAllFree = sprint.length > 0 && sprint.every((r) => r.k === "Free");
  const bookPrice = budget.find(([label]) => /AI Engineering/.test(label))?.[1];
  const credits = budget.find(([label]) => /API credits/i.test(label))?.[1];
  const coreLine = `${coreFree} of ${core.length} core resources are free`;
  const bookLine =
    bookChapters * 2 > corePaid.length
      ? `Of the ${corePaid.length} paid core picks, ${bookChapters} are chapters of the same book.`
      : "Courses, docs, videos and papers from the people who build the models and tools.";

  const points = [
    {
      icon: CircleCheck,
      title: sprintAllFree ? `All ${sprint.length} sprint resources are free` : coreLine,
      text: sprintAllFree ? `On the full program, ${coreLine}. ${bookLine}` : bookLine,
    },
    {
      icon: BookOpen,
      title: "Buy one book",
      text: `Chip Huyen's AI Engineering${bookPrice ? `, about $${bookPrice}` : ""}. You read parts of it in ${bookCourses} courses of the full program${sprintAllFree ? "; the sprint doesn't need it" : ""}.`,
    },
    {
      icon: KeyRound,
      title: "Pay for API credits",
      text: credits ? `About $${credits} over a year of building, less on the ${TRACKS.sprint.name}. Set hard spending limits from day one.` : "Set hard spending limits in every provider console from day one.",
    },
    {
      icon: Users,
      title: "Pay for a cohort only for structure",
      text: "If you need deadlines, feedback on your work or a peer group, a cohort can be worth it. The knowledge itself is here.",
    },
  ];

  return (
    <section id="verdict" aria-labelledby="verdict-title" className="relative scroll-mt-24 overflow-hidden rounded-lg border border-line bg-surface shadow-card">
      <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-accent" />
      <div className="grid md:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-3 border-b border-line p-5 pl-6 sm:p-6 sm:pl-7 md:border-r md:border-b-0">
          <div>
            <div className="eyebrow">Bootcamps</div>
            <h2 id="verdict-title" className="mt-1 text-lg leading-snug font-bold tracking-tight">
              Do you need a bootcamp?
            </h2>
          </div>
          <p className="text-6xl leading-none font-extrabold tracking-tight text-fg">No.</p>
        </div>
        <div className="p-5 pl-6 sm:p-6">
          <p className="text-[15px] leading-relaxed text-muted">
            {sprintAllFree ? `Everything on the ${TRACKS.sprint.name} is free, and almost all of the full program's core is too.` : "Almost everything in the core is free."}{" "}
            The one book worth buying is Chip Huyen&apos;s AI Engineering, and your main running cost is API credits. A paid program buys you structure, not knowledge
            you can&apos;t get here.
          </p>
          <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {points.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2 text-fg" aria-hidden>
                  <Icon size={16} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold">{title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <TextLink href="#programs" className="mt-5 min-h-10">
            Compare free, low-cost and premium programs <ChevronRight size={16} aria-hidden />
          </TextLink>
        </div>
      </div>
    </section>
  );
}
