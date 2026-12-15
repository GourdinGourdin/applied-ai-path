import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BookOpen, ChevronDown, ChevronRight, Clock, FolderGit2, MessageSquare, Scale } from "lucide-react";
import { CourseIcon } from "@/components/course-icon";
import { ArtSummit } from "@/components/illustrations";
import { Button, Card, Eyebrow, Pill, SectionTitle, TextLink, cn } from "@/components/ui";
import { courseById, courseNumber } from "@/data/courses";
import { portfolio, roles } from "@/data/content";
import { TRACKS } from "@/lib/curriculum";
import { DEFAULT_HPW, facts, fmt } from "./facts";
import { TrackGrid } from "./track-grid";

const container = "mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-10";
const inlineLink = "font-semibold text-link underline underline-offset-4";
const pad2 = (n: number) => String(n).padStart(2, "0");

/** Landing section: eyebrow, SectionTitle (with icon and optional "See all") and content. */
function Section({
  id,
  eyebrow,
  title,
  subtitle,
  icon,
  action,
  children,
  className,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("py-14 sm:py-16", className)}>
      <div className={container}>
        <Eyebrow className="mb-2">{eyebrow}</Eyebrow>
        <SectionTitle title={<span id={`${id}-title`}>{title}</span>} subtitle={subtitle} icon={icon} action={action} className="mb-6" />
        {children}
      </div>
    </section>
  );
}

/** Dense row of key numbers, all computed from the curriculum. */
export function StatsBand() {
  const stats = [
    { value: facts.courses, label: "courses, from setup to job offers" },
    { value: `${facts.sprintWeeks} weeks`, label: `for the sprint at ${DEFAULT_HPW} h a week; the full program is ${fmt(facts.hours)} h` },
    { value: facts.projects, label: "portfolio projects to show employers" },
    { value: facts.questions, label: "interview questions with model answers" },
    { value: facts.resources, label: `curated resources, ${facts.freeResources} of them free` },
  ];
  return (
    <section aria-label="The track in numbers" className="border-b border-line bg-surface">
      <div className={container}>
        <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-5">
          {stats.map((s, i) => (
            <div key={s.label} className={cn("flex flex-col-reverse bg-surface px-4 py-6 sm:px-6", i === stats.length - 1 && "col-span-2 lg:col-span-1")}>
              <dt className="mt-1 text-sm leading-snug text-muted">{s.label}</dt>
              <dd className="text-[26px] font-extrabold leading-tight tracking-tight tabular-nums sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function CoursesSection() {
  return (
    <Section
      id="courses"
      eyebrow="Curriculum"
      title="Courses on the track"
      subtitle={`${facts.courses} courses in order. Each has core concepts, guided resources, exercises and a self-test, and most end in a portfolio project.`}
      icon={<BookOpen size={22} className="text-muted" aria-hidden />}
      action={
        <TextLink href="/courses">
          See all <ChevronRight size={16} aria-hidden />
        </TextLink>
      }
    >
      <TrackGrid />
    </Section>
  );
}

export function HowItWorks() {
  const steps = [
    {
      eyebrow: "Learn",
      title: "Narrated lessons, videos and readings",
      text: `Short lessons that an AI guide can read aloud, videos that play on the page, and ${facts.resources} hand-picked resources, ${facts.freeResources} of them free.`,
    },
    { eyebrow: "Practice", title: "Turn it into code", text: "Hands-on exercises with step-by-step instructions, then a quick check that you understood what you built." },
    {
      eyebrow: "Build",
      title: "Ship a portfolio project",
      text: `${facts.projects} projects that the site checks in your GitHub repository. Each reuses the last, so you finish with one coherent body of work.`,
    },
    {
      eyebrow: "Prove",
      title: "Pass the quizzes and the exam",
      text: `Every chapter ends in a quiz and every course in an exam, all graded by the site. Then drill ${facts.questions} interview questions and ${facts.designPrompts} AI system design prompts.`,
    },
  ];
  return (
    <Section
      id="how"
      eyebrow="How it works"
      title="The same four steps in every course"
      subtitle="You learn on the site, and the site checks what you learned. Passing a chapter quiz earns its XP."
      className="border-y border-line bg-surface"
    >
      <ol className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="bg-surface p-5 sm:p-6">
            <div className="text-5xl font-extrabold leading-none tracking-tight tabular-nums" aria-hidden>
              {pad2(i + 1)}
            </div>
            <Eyebrow className="mt-5">
              <span className="sr-only">Step {i + 1}: </span>
              {s.eyebrow}
            </Eyebrow>
            <h3 className="mt-1.5 text-lg font-bold leading-snug tracking-tight">{s.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function PortfolioSection() {
  return (
    <Section
      id="portfolio"
      eyebrow="Your portfolio"
      title={`${facts.projects} projects you can show in an interview`}
      subtitle="Each project has acceptance criteria and builds on the last, so a reviewer can follow your work from template to production."
      icon={<FolderGit2 size={22} className="text-muted" aria-hidden />}
      action={
        <TextLink href="/projects">
          See all <ChevronRight size={16} aria-hidden />
        </TextLink>
      }
    >
      <div className="rounded-lg bg-surface-2 p-3 sm:p-5">
        <ul className="grid gap-3 md:grid-cols-2">
          {portfolio.map((p) => {
            const c = courseById(p.courseId);
            return (
              <li key={p.name} className="flex min-w-0 gap-4 rounded-lg border border-line bg-surface p-4 shadow-card">
                {c && <CourseIcon course={c} size={36} />}
                <div className="min-w-0 flex-1">
                  <Eyebrow>{c ? `Project · Course ${pad2(courseNumber(c))}` : "Project"}</Eyebrow>
                  <h3 className="mt-1 font-bold leading-snug tracking-tight">{p.name}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted">{p.blurb}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${p.name} stack`}>
                    {p.stack.map((t) => (
                      <li key={t} className="rounded-md bg-surface-2 px-2 py-0.5 text-[13px] font-semibold">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}

export function RolesSection() {
  const cols = [
    { key: "builds", label: "What you build" },
    { key: "skills", label: "Core skills" },
    { key: "interviews", label: "How they interview" },
  ] as const;
  return (
    <Section
      id="roles"
      eyebrow="Where the role fits"
      title="Applied AI engineer vs. related roles"
      subtitle="You build products on top of foundation models. You don't train them from scratch, but you do ship, measure and improve them."
      icon={<Scale size={22} className="text-muted" aria-hidden />}
      className="border-y border-line bg-surface"
    >
      <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {roles.map((r) => (
          <li key={r.role} className={cn("rounded-lg border bg-surface p-5 shadow-card", r.me ? "border-fg" : "border-line")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold tracking-tight">{r.role}</h3>
              {r.me && <Pill tone="dark">This track</Pill>}
            </div>
            <dl className="mt-3 space-y-3 text-[15px]">
              {cols.map((c) => (
                <div key={c.key}>
                  <dt className="eyebrow">{c.label}</dt>
                  <dd className="mt-0.5">{r[c.key]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      <Card className="hidden overflow-hidden lg:block">
        <table className="w-full text-left text-[15px]">
          <caption className="sr-only">How the applied AI engineer role compares with related roles</caption>
          <thead className="border-b border-line bg-surface-2">
            <tr>
              <th scope="col" className="eyebrow w-[20%] px-5 py-3">
                Role
              </th>
              {cols.map((c) => (
                <th key={c.key} scope="col" className="eyebrow px-5 py-3">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {roles.map((r) => (
              <tr key={r.role} className={r.me ? "bg-bg" : undefined}>
                <th scope="row" className="px-5 py-4 align-top font-bold">
                  <span className="block">{r.role}</span>
                  {r.me && (
                    <Pill tone="dark" className="mt-2">
                      This track
                    </Pill>
                  )}
                </th>
                {cols.map((c) => (
                  <td key={c.key} className={cn("px-5 py-4 align-top leading-relaxed", r.me ? "text-fg" : "text-muted")}>
                    {r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Section>
  );
}

export function FaqSection() {
  const { hoursByBg } = facts;
  const faqs: { q: string; a: ReactNode }[] = [
    {
      q: "Is it free?",
      a: (
        <>
          Yes. The platform is free and needs no account.{" "}
          {facts.sprintFreeResources === facts.sprintResources
            ? `Every resource on the ${TRACKS.sprint.name} is free, as are ${facts.freeResources} of the ${facts.resources} linked resources overall.`
            : `${facts.freeResources} of the ${facts.resources} linked resources are free.`}{" "}
          Paid and freemium ones are labelled so you can choose. Expect to spend a little on model API credits while you build, and set hard spending limits in each
          provider&apos;s console (course 0 shows you how).
        </>
      ),
    },
    {
      q: "Do I need a bootcamp?",
      a: (
        <>
          No. Free and low-cost resources cover everything. If you want live deadlines, feedback and peers, paid cohorts are listed on the{" "}
          <Link href="/resources" className={inlineLink}>
            resources page
          </Link>
          , but they&apos;re optional.
        </>
      ),
    },
    {
      q: "How long does it take?",
      a: (
        <>
          Two tracks share the same courses. The {TRACKS.sprint.name} is about {fmt(facts.sprintHoursByBg.some)} hours if you can already code a little (
          {fmt(facts.sprintHoursByBg.new)} if you&apos;re new to programming, {fmt(facts.sprintHoursByBg.dev)} if you&apos;re a developer): about {facts.sprintWeeks} weeks at{" "}
          {DEFAULT_HPW} hours a week. The full program goes deeper: about {fmt(hoursByBg.some)} hours, roughly {facts.monthsAtDefault} months. Use the{" "}
          <Link href="/track" className={inlineLink}>
            track calculator
          </Link>{" "}
          to get dates for your own pace and start date.
        </>
      ),
    },
    {
      q: "What background do I need?",
      a: (
        <>
          None in particular, and no degree or machine-learning background. If you&apos;re new to programming, the software foundations course starts with Python from scratch
          and your plan adds beginner resources. If you already code, skim the foundations and go straight to building the template project.
        </>
      ),
    },
    {
      q: "Where is my progress saved?",
      a: (
        <>
          In this browser, using local storage. Nothing is sent to a server and there&apos;s no account to create. To move to another device or keep a backup, export your progress
          from the{" "}
          <Link href="/dashboard" className={inlineLink}>
            dashboard
          </Link>{" "}
          and import it on the other side.
        </>
      ),
    },
  ];
  return (
    <section id="faq" aria-labelledby="faq-title" className="py-14 sm:py-16">
      <div className={cn(container, "grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14")}>
        <div>
          <Eyebrow className="mb-2">Questions</Eyebrow>
          <h2 id="faq-title" className="flex items-center gap-2 text-[22px] font-bold tracking-tight">
            <MessageSquare size={22} className="text-muted" aria-hidden />
            Frequently asked questions
          </h2>
          <p className="mt-2 text-[15px] text-muted">
            Anything else? The{" "}
            <Link href="/resources" className={inlineLink}>
              resources page
            </Link>{" "}
            lists every link on the track with its price and length.
          </p>
        </div>
        <div className="border-t border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[17px] font-semibold hover:text-fg/80 [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown size={20} className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="max-w-2xl pb-5 text-[15px] leading-relaxed text-muted">{f.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="pb-14 sm:pb-16">
      <div className={container}>
        <div className="ink-lines flex items-center gap-8 overflow-hidden rounded-xl bg-ink px-6 py-10 text-ink-fg sm:px-10 [--focus:var(--ink-fg)]">
          <div className="min-w-0 flex-1">
            <div className="eyebrow !text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} aria-hidden /> Course 00 · about {facts.firstCourseHours} hours
              </span>
            </div>
            <h2 id="cta-title" className="mt-3 text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">
              Start with course 0 today
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Set up your machine, call three model APIs from one script and start a public learning log. Your progress saves as you go.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button href="/dashboard" size="lg">
                Start learning <ArrowRight size={18} aria-hidden />
              </Button>
              <Button href="/track" variant="inverse" size="lg">
                Plan your timeline
              </Button>
            </div>
          </div>
          <div className="hidden shrink-0 md:block" aria-hidden>
            <ArtSummit size={200} />
          </div>
        </div>
      </div>
    </section>
  );
}
