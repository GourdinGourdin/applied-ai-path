import { ArrowDown, BookOpen, CircleCheck, KeyRound, Users } from "lucide-react";
import { courses } from "@/data/courses";
import { budget } from "@/data/raw";

const isCoreBook = (t: string) => /^AI Engineering\b/.test(t);

/** "Do you need a bootcamp?" Every number is computed from the curriculum and budget data. */
export function BootcampVerdict() {
  const core = courses.flatMap((c) => c.res).filter((r) => r.c === 1);
  const coreFree = core.filter((r) => r.k === "Free").length;
  const corePaid = core.filter((r) => r.k === "Paid");
  const bookChapters = corePaid.filter((r) => isCoreBook(r.t)).length;
  const bookCourses = courses.filter((c) => c.res.some((r) => r.c === 1 && isCoreBook(r.t))).length;
  const bookPrice = budget.find(([label]) => /AI Engineering/.test(label))?.[1];
  const credits = budget.find(([label]) => /API credits/i.test(label))?.[1];

  const points = [
    {
      icon: CircleCheck,
      title: `${coreFree} of ${core.length} core resources are free`,
      text:
        bookChapters * 2 > corePaid.length
          ? `Of the ${corePaid.length} paid core picks, ${bookChapters} are chapters of the same book.`
          : "Courses, docs, videos and papers from the people who build the models and tools.",
    },
    {
      icon: BookOpen,
      title: "Buy one book",
      text: `Chip Huyen's AI Engineering${bookPrice ? `, about $${bookPrice}` : ""}. You read parts of it in ${bookCourses} courses.`,
    },
    {
      icon: KeyRound,
      title: "Pay for API credits",
      text: credits ? `About $${credits} over a year of building, with hard spending limits set from day one.` : "Set hard spending limits in every provider console from day one.",
    },
    {
      icon: Users,
      title: "Pay for a cohort only for structure",
      text: "If you need deadlines, feedback on your work or a peer group, a cohort can be worth it. The knowledge itself is here.",
    },
  ];

  return (
    <section id="verdict" aria-labelledby="verdict-title" className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="grid md:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-4 bg-brand p-6 text-brand-ink sm:p-7">
          <h2 id="verdict-title" className="text-lg leading-snug font-bold">
            Do you need a bootcamp?
          </h2>
          <p className="text-6xl leading-none font-black tracking-tight">No.</p>
        </div>
        <div className="p-6 sm:p-7">
          <p className="text-[15px] text-muted">
            Almost everything in the core is free. The one book worth buying is Chip Huyen&apos;s AI Engineering, and your main running cost is API credits. A paid
            program buys you structure, not knowledge you can&apos;t get here.
          </p>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2">
            {points.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2" aria-hidden>
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <a href="#programs" className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">
            Compare free, low-cost and premium programs <ArrowDown size={15} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
