"use client";
import { GraduationCap } from "lucide-react";
import { currentCourse } from "@/lib/curriculum";
import { useProgress, type ProgressState } from "@/lib/progress";
import { Page, SectionTitle, cn } from "@/components/ui";
import { Achievements } from "./achievements";
import { ActivityCard } from "./activity-card";
import { HeadLink, useHydrated } from "./bits";
import { ContinueCard } from "./continue-card";
import { DailyGoal } from "./daily-goal";
import { DataCard } from "./data-card";
import { MyCourses } from "./my-courses";
import { NextUp } from "./next-up";
import { PlanCard } from "./plan-card";
import { ReviewPanel } from "./review-panel";
import { WeeklyActivity } from "./weekly-activity";

/*
 * The learner's home, laid out like a learning platform's "Home" screen.
 * xl: main column (2/3) + right rail (1/3). Below xl everything stacks, with the rail
 * right after the continue card. Grid placement (not duplicated markup) does the reordering.
 * Everything depends on localStorage and today's date, so a skeleton renders until hydration.
 */
const layout = "grid gap-6 xl:grid-cols-3 xl:grid-rows-[auto_1fr] xl:gap-x-8";
const mainTop = "min-w-0 xl:col-span-2 xl:col-start-1 xl:row-start-1";
const mainRest = "min-w-0 space-y-10 xl:col-span-2 xl:col-start-1 xl:row-start-2";
const rail = "grid content-start gap-4 sm:grid-cols-2 xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:grid-cols-1";

export function Dashboard() {
  const ready = useHydrated();
  const s = useProgress();
  return ready ? <DashboardContent s={s} /> : <DashboardSkeleton />;
}

function DashboardContent({ s }: { s: ProgressState }) {
  const cur = currentCourse(s);
  return (
    <Page>
      <h1 className="sr-only">Dashboard</h1>
      <div className={layout}>
        <section aria-labelledby="learn-title" className={mainTop}>
          <SectionTitle
            icon={<GraduationCap size={22} className="text-muted" aria-hidden />}
            title={
              <span id="learn-title">
                <HeadLink href="/courses">Learn</HeadLink>
              </span>
            }
          />
          <ContinueCard s={s} course={cur} />
        </section>

        <aside aria-label="Your activity and settings" className={rail}>
          <ActivityCard s={s} />
          <DailyGoal s={s} />
          <WeeklyActivity s={s} />
          <PlanCard s={s} />
          <DataCard s={s} className="sm:col-span-2 xl:col-span-1" />
        </aside>

        <div className={mainRest}>
          <ReviewPanel s={s} course={cur} />
          <MyCourses s={s} />
          <NextUp s={s} course={cur} />
          <Achievements s={s} />
        </div>
      </div>
    </Page>
  );
}

function DashboardSkeleton() {
  const block = "animate-pulse rounded-lg bg-surface-2";
  return (
    <Page>
      <h1 className="sr-only">Dashboard</h1>
      <div aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading your dashboard</span>
        <div className={layout} aria-hidden>
          <div className={mainTop}>
            <div className="mb-4 h-7 w-32 animate-pulse rounded-md bg-surface-2" />
            <div className="h-72 animate-pulse rounded-xl bg-ink" />
          </div>
          <div className={rail}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={cn(block, i < 2 ? "h-44" : "h-40")} />
            ))}
          </div>
          <div className={cn(mainRest, "!space-y-6")}>
            <div className={cn(block, "h-56")} />
            <div className={cn(block, "h-48")} />
          </div>
        </div>
      </div>
    </Page>
  );
}
