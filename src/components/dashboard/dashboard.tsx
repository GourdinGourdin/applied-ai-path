"use client";
import Link from "next/link";
import { ArrowRight, Award, Flame, GraduationCap, Route, SlidersHorizontal, Target, Zap } from "lucide-react";
import { courseNumber } from "@/data/courses";
import {
  courseHours,
  courseProgress,
  currentCourse,
  fmtDate,
  levelFromXp,
  parseDay,
  planCourses,
  streak,
  timeline,
  todayKey,
  totalXp,
} from "@/lib/curriculum";
import { useProgress, type ProgressState } from "@/lib/progress";
import { Button, Card, Page, PageHeader, ProgressBar, StatTile, cn } from "@/components/ui";
import { Achievements } from "./achievements";
import { bestStreak, fmtNum, useHydrated } from "./bits";
import { ContinueCard } from "./continue-card";
import { DailyGoal } from "./daily-goal";
import { DataCard } from "./data-card";
import { MyCourses } from "./my-courses";
import { NextUp } from "./next-up";
import { WeeklyActivity } from "./weekly-activity";

/**
 * The learner's home. Everything here depends on localStorage and today's date,
 * so it renders a skeleton on the server and fills in after hydration.
 */
export function Dashboard() {
  const ready = useHydrated();
  const s = useProgress();
  return <div className="[--accent:#EAB308] dark:[--accent:var(--brand)]">{ready ? <DashboardContent s={s} /> : <DashboardSkeleton />}</div>;
}

function DashboardContent({ s }: { s: ProgressState }) {
  const cur = currentCourse(s);
  const plan = timeline(s.prefs);
  const anyProgress = Object.keys(s.done).length > 0 || Object.keys(s.practice).length > 0;
  const today = parseDay(todayKey()).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  let status: string;
  if (!cur) status = "You've completed every course on the track. Time to apply.";
  else if (!anyProgress)
    status = `Start with course ${courseNumber(cur)}, ${cur.t}. At ${s.prefs.hpw} h a week you'd finish the track by ${fmtDate(plan.end)}.`;
  else status = `You're on course ${courseNumber(cur)}, ${cur.t}. At ${s.prefs.hpw} h a week your plan finishes on ${fmtDate(plan.end)}.`;

  return (
    <Page>
      <PageHeader
        kicker={today}
        title={anyProgress ? "Welcome back" : "Let's get you started"}
        subtitle={status}
        actions={
          <Button href="/track" variant="secondary">
            <SlidersHorizontal size={16} aria-hidden /> Adjust your plan
          </Button>
        }
      />

      {!anyProgress && cur && <GettingStarted s={s} />}

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
        <div className="lg:col-span-2">
          <ContinueCard s={s} course={cur} />
        </div>
        <DailyGoal s={s} />
      </div>

      <Stats s={s} />

      <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
        <div className="lg:col-span-2">
          <NextUp s={s} course={cur} />
        </div>
        <WeeklyActivity s={s} />
      </div>

      <div className="mt-12">
        <MyCourses s={s} />
      </div>

      <div className="mt-12 space-y-6">
        <Achievements s={s} />
        <DataCard s={s} />
      </div>
    </Page>
  );
}

function Stats({ s }: { s: ProgressState }) {
  const xp = totalXp(s);
  const todayXp = s.xpLog[todayKey()] || 0;
  const lv = levelFromXp(xp);
  const st = streak(s.xpLog);
  const best = bestStreak(s.xpLog);
  const courses = planCourses(s.prefs);
  const progress = courses.map((c) => courseProgress(c, s));
  const finished = progress.filter((p) => p.finished).length;
  const inProgress = progress.filter((p) => p.started && !p.finished).length;
  const done = progress.reduce((a, p) => a + p.done, 0);
  const total = progress.reduce((a, p) => a + p.total, 0);
  const trackPct = total ? Math.round((done / total) * 100) : 0;

  return (
    <section aria-label="Your stats" className="mt-4 lg:mt-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        <StatTile icon={<Zap size={16} className="text-yellow-500" aria-hidden />} label="Total XP" value={<span className="tabular-nums">{fmtNum(xp)}</span>} sub={`+${fmtNum(todayXp)} today`} />
        <StatTile
          icon={<Award size={16} aria-hidden />}
          label="Level"
          value={`Level ${lv.level}`}
          sub={
            <div>
              <ProgressBar value={lv.intoLevel / lv.levelSize} color="var(--accent)" height={6} className="mt-1.5" />
              <p className="mt-1.5">
                {fmtNum(lv.levelSize - lv.intoLevel)} XP to level {lv.level + 1}
              </p>
            </div>
          }
        />
        <StatTile
          icon={<Flame size={16} className={st > 0 ? "text-orange-500" : undefined} aria-hidden />}
          label="Streak"
          value={`${st} day${st === 1 ? "" : "s"}`}
          sub={st === 0 ? "Earn XP today to start one" : todayXp > 0 ? `Active today · best ${best}` : `Earn XP today to keep it · best ${best}`}
        />
        <StatTile
          icon={<GraduationCap size={16} aria-hidden />}
          label="Courses completed"
          value={
            <span className="tabular-nums">
              {finished} <span className="text-base font-semibold text-muted">/ {courses.length}</span>
            </span>
          }
          sub={`${inProgress} in progress`}
        />
        <StatTile
          icon={<Route size={16} aria-hidden />}
          label="Track completion"
          value={<span className="tabular-nums">{trackPct}%</span>}
          sub={`${fmtNum(done)} of ${fmtNum(total)} items`}
          className="col-span-2 sm:col-span-1"
        />
      </div>
    </section>
  );
}

/** Three first steps for a brand-new learner. */
function GettingStarted({ s }: { s: ProgressState }) {
  const first = planCourses(s.prefs)[0];
  const steps = [
    {
      title: "Pick your pace",
      text: "Set your background and weekly hours to get dates for every course.",
      href: "/track",
      cta: "Open the planner",
    },
    {
      title: `Start course ${courseNumber(first)}`,
      text: `${first.t}: about ${courseHours(first, s.prefs.bg).total} hours to set up and see what the job involves.`,
      href: `/courses/${first.slug}`,
      cta: "Open the course",
    },
    {
      title: "Choose a daily goal",
      text: "Small daily wins add up. Pick 50, 100 or 200 XP a day.",
      href: "#daily-goal",
      cta: "Set your goal",
    },
  ];
  return (
    <section aria-labelledby="start-title" className="mb-6">
      <h2 id="start-title" className="sr-only">
        Get started in three steps
      </h2>
      <ol className="grid gap-3 md:grid-cols-3">
        {steps.map((st, i) => (
          <li key={st.title}>
            <Link
              href={st.href}
              className="group flex h-full gap-4 rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-fg/30 hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,.25)]"
            >
              <span
                className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold", i === 1 ? "bg-brand text-brand-ink" : "bg-surface-2 text-fg")}
                aria-hidden
              >
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{st.title}</span>
                <span className="mt-1 block text-sm text-muted">{st.text}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 group-hover:underline">
                  {st.cta} <ArrowRight size={14} aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function DashboardSkeleton() {
  const block = "animate-pulse rounded-2xl bg-surface-2";
  return (
    <Page>
      <div aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading your dashboard</span>
        <div className="mb-8 space-y-3" aria-hidden>
          <div className="h-4 w-40 animate-pulse rounded bg-surface-2" />
          <div className="h-10 w-72 max-w-full animate-pulse rounded-lg bg-surface-2" />
          <div className="h-5 w-[32rem] max-w-full animate-pulse rounded bg-surface-2" />
        </div>
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-6" aria-hidden>
          <div className={cn(block, "h-80 lg:col-span-2")} />
          <Card className="grid h-80 place-items-center">
            <Target size={40} className="text-line" />
          </Card>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-6 lg:grid-cols-5 lg:gap-4" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={cn(block, "h-28", i === 4 && "col-span-2 sm:col-span-1")} />
          ))}
        </div>
      </div>
    </Page>
  );
}
