import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BookOpen, ChevronDown, Code, FolderGit2, MessageSquare } from "lucide-react";
import { CourseIcon } from "@/components/course-icon";
import { Button, Card, LevelBadge, Pill, cn } from "@/components/ui";
import { courseById, courseNumber } from "@/data/courses";
import { portfolio, roles } from "@/data/content";
import { DEFAULT_HPW, coursesAtLevel, facts, hoursFor, levels } from "./facts";
import { TrackGrid } from "./track-grid";

const linkCls = "inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold underline-offset-4 hover:underline";

function Section({
  id,
  kicker,
  title,
  subtitle,
  action,
  children,
  className,
}: {
  id: string;
  kicker: string;
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("py-16 sm:py-24", className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-muted">
              <span className="h-1.5 w-6 rounded-full bg-brand" aria-hidden />
              {kicker}
            </p>
            <h2 id={`${id}-title`} className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {title}
            </h2>
            {subtitle && <p className="mt-3 text-lg text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}

/** Skills grouped by level, each chip tagged with its course colour. */
export function SkillsSection() {
  const skillCount = new Set(levels.flatMap((l) => coursesAtLevel(l.level).flatMap((c) => c.skills))).size;
  return (
    <Section
      id="skills"
      kicker="Skills you'll learn"
      title="From Python basics to production AI systems"
      subtitle={`${skillCount} practical skills across ${facts.courses} courses, from Python and SQL to MCP, evals and fine-tuning.`}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {levels.map((l) => {
          const list = coursesAtLevel(l.level);
          const hours = list.reduce((a, c) => a + hoursFor(c), 0);
          const first = courseNumber(list[0]);
          const last = courseNumber(list[list.length - 1]);
          return (
            <Card key={l.level} className="flex flex-col p-6">
              <div className="flex items-center justify-between gap-3">
                <LevelBadge level={l.level} />
                <span className="text-[13px] font-medium text-muted">
                  Courses {first}–{last} · {hours} h
                </span>
              </div>
              <h3 className="mt-4 text-xl font-bold tracking-tight">{l.title}</h3>
              <p className="mt-1 text-[15px] text-muted">{l.blurb}</p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${l.title} skills`}>
                {list.flatMap((c) =>
                  c.skills.map((sk) => (
                    <li key={c.id + sk} className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1.5 text-sm font-medium">
                      <span className="size-2 shrink-0 rounded-full" style={{ background: c.color }} aria-hidden />
                      {sk}
                    </li>
                  )),
                )}
              </ul>
              <div className="mt-auto pt-6">
                <ul className="flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-4 text-[13px] text-muted" aria-label={`${l.title} courses`}>
                  {list.map((c) => (
                    <li key={c.id} className="inline-flex items-center gap-1.5">
                      <CourseIcon course={c} size={20} className="rounded-md" />
                      {c.s}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          );
        })}
      </div>
    </Section>
  );
}

export function TrackSection() {
  return (
    <Section
      id="track"
      kicker="The track"
      title={`${facts.courses} courses, one clear path`}
      subtitle="Each course has core concepts, guided resources, exercises and a self-test, and most end in a portfolio project. Pass the self-test and you're ready for the next one."
      action={
        <Link href="/courses" className={linkCls}>
          Browse all courses <ArrowRight size={16} aria-hidden />
        </Link>
      }
      className="border-y border-line bg-surface"
    >
      <TrackGrid />
    </Section>
  );
}

export function HowItWorks() {
  const steps = [
    {
      icon: BookOpen,
      title: "Learn from curated resources",
      text: `${facts.resources} hand-picked courses, docs, videos and books, core first and optional for depth. ${facts.freeResources} of them are free.`,
    },
    { icon: Code, title: "Practice with exercises", text: "Short, focused builds after each block of reading, so the concepts turn into code you wrote yourself." },
    {
      icon: FolderGit2,
      title: "Build portfolio projects",
      text: `${facts.projects} projects with clear acceptance criteria. Each one reuses the last, so you finish with a coherent body of work.`,
    },
    {
      icon: MessageSquare,
      title: "Prove it",
      text: `Every course ends in a self-test. Then drill ${facts.questions} interview questions and ${facts.designPrompts} AI system design prompts.`,
    },
  ];
  return (
    <Section id="how" kicker="How it works" title="Learn, practice, build, prove" subtitle="The same four-step loop in every course. You earn XP for every step you tick off.">
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="relative rounded-2xl border border-line bg-surface p-6">
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-xl bg-brand text-brand-ink" aria-hidden>
                <s.icon size={22} />
              </span>
              <span className="text-5xl font-bold tabular-nums text-fg/10" aria-hidden>
                {i + 1}
              </span>
            </div>
            <h3 className="mt-5 text-lg font-bold tracking-tight">
              <span className="sr-only">Step {i + 1}: </span>
              {s.title}
            </h3>
            <p className="mt-2 text-[15px] text-muted">{s.text}</p>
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
      kicker="Your portfolio"
      title={`${facts.projects} projects you can show in an interview`}
      subtitle="Each project has clear acceptance criteria, and each builds on the last, so you finish with a body of work a reviewer can follow."
      action={
        <Link href="/projects" className={linkCls}>
          See project briefs <ArrowRight size={16} aria-hidden />
        </Link>
      }
      className="border-y border-line bg-surface"
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {portfolio.map((p) => {
          const c = courseById(p.courseId);
          return (
            <li key={p.name} className="flex flex-col rounded-2xl border border-line bg-bg p-5">
              {c && (
                <div className="flex items-center gap-2.5 text-[13px] font-medium text-muted">
                  <CourseIcon course={c} size={28} className="rounded-lg" />
                  Course {courseNumber(c)} · {c.s}
                </div>
              )}
              <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight">{p.name}</h3>
              <p className="mt-1.5 text-[15px] text-muted">{p.blurb}</p>
              <ul className="mt-auto flex flex-wrap gap-1.5 pt-4" aria-label="Stack">
                {p.stack.map((t) => (
                  <li key={t}>
                    <Pill tone="outline">{t}</Pill>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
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
      kicker="Where this role fits"
      title="Applied AI engineer vs. related roles"
      subtitle="You build products on top of foundation models. You don't need to train them from scratch, but you do need to ship, measure and improve them."
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:hidden">
        {roles.map((r) => (
          <li key={r.role} className={cn("rounded-2xl border p-5", r.me ? "border-fg bg-surface ring-1 ring-fg" : "border-line bg-surface")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold tracking-tight">{r.role}</h3>
              {r.me && <Pill tone="brand">This track</Pill>}
            </div>
            <dl className="mt-3 space-y-3 text-[15px]">
              {cols.map((c) => (
                <div key={c.key}>
                  <dt className="text-[13px] font-semibold text-muted">{c.label}</dt>
                  <dd className="mt-0.5">{r[c.key]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface lg:block">
        <table className="w-full text-left text-[15px]">
          <caption className="sr-only">How the applied AI engineer role compares with related roles</caption>
          <thead className="bg-surface-2 text-[13px] text-muted">
            <tr>
              <th scope="col" className="w-[19%] px-5 py-3 font-semibold">
                Role
              </th>
              {cols.map((c) => (
                <th key={c.key} scope="col" className="px-5 py-3 font-semibold">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {roles.map((r) => (
              <tr key={r.role} className={r.me ? "bg-brand/10" : undefined}>
                <th scope="row" className="px-5 py-4 align-top font-semibold">
                  <span className="block">{r.role}</span>
                  {r.me && (
                    <Pill tone="brand" className="mt-2">
                      This track
                    </Pill>
                  )}
                </th>
                {cols.map((c) => (
                  <td key={c.key} className={cn("px-5 py-4 align-top", r.me ? "text-fg" : "text-muted")}>
                    {r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
          Yes. The platform is free and needs no account. {facts.freeResources} of the {facts.resources} linked resources are free; paid and freemium ones are labelled so you can
          choose. Expect to spend a little on model API credits while you build, and set hard spending limits in each provider&apos;s console (course 0 shows you how).
        </>
      ),
    },
    {
      q: "Do I need a bootcamp?",
      a: (
        <>
          No. The track is built so free and low-cost resources cover everything. If you want live deadlines, feedback and peers, paid cohorts are listed on the{" "}
          <Link href="/resources" className="font-semibold text-fg underline underline-offset-4">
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
          About {hoursByBg.some.toLocaleString("en-US")} hours if you can already code a little, {hoursByBg.new.toLocaleString("en-US")} if you&apos;re new to programming and{" "}
          {hoursByBg.dev.toLocaleString("en-US")} if you&apos;re already a developer. At {DEFAULT_HPW} hours a week that&apos;s roughly {facts.monthsAtDefault} months; at 25
          hours, about {facts.monthsAt25}. Use the{" "}
          <Link href="/track" className="font-semibold text-fg underline underline-offset-4">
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
          and your plan adds beginner resources. If you already code, you skim the foundations and go straight to building the template project.
        </>
      ),
    },
    {
      q: "Where is my progress saved?",
      a: (
        <>
          In this browser, using local storage. Nothing is sent to a server and there&apos;s no account to create. To move to another device or keep a backup, export your progress
          from the{" "}
          <Link href="/dashboard" className="font-semibold text-fg underline underline-offset-4">
            dashboard
          </Link>{" "}
          and import it on the other side.
        </>
      ),
    },
  ];
  return (
    <Section id="faq" kicker="Questions" title="Frequently asked questions">
      <div className="mx-auto max-w-3xl space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-2xl border border-line bg-surface open:shadow-[0_8px_30px_-16px_rgba(0,0,0,.2)]">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-base font-semibold hover:bg-surface-2/60 [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown size={20} className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <div className="px-5 pb-5 text-[15px] leading-relaxed text-muted">{f.a}</div>
          </details>
        ))}
      </div>
    </Section>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#111318] px-6 py-12 text-white ring-1 ring-white/10 sm:px-12 sm:py-16">
        <div aria-hidden className="pointer-events-none absolute -right-32 -top-40 -z-10 size-[480px] rounded-full bg-brand/20 blur-3xl" />
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <h2 id="cta-title" className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Start with course 0 <span className="text-brand">today</span>
            </h2>
            <p className="mt-4 text-lg text-white/70">
              About {facts.firstCourseHours} hours to set up your machine, call three model APIs from one script and start a public learning log. Your progress saves as you go.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Button href="/dashboard" size="lg">
              Start the track <ArrowRight size={18} />
            </Button>
            <Link
              href="/track"
              className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-white/20 px-6 text-base font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/10"
            >
              Plan your timeline
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
