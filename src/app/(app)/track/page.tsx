import type { Metadata } from "next";
import { Page } from "@/components/ui";
import { PaceSettings } from "@/components/track/pace-settings";
import { StudyRules, StudyWeek } from "@/components/track/study-week";
import { KeyFigures, TrackHero } from "@/components/track/track-header";
import { TrackPath } from "@/components/track/track-path";
import { TrackTimeline } from "@/components/track/track-timeline";
import { TrackPicker } from "@/components/track/track-picker";

export const metadata: Metadata = {
  title: "Applied AI Engineer career track",
  description: "Your plan to become an applied AI engineer: pace, timeline, projected finish date and every course in order.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return (
    <Page>
      <TrackHero />
      <div className="space-y-8">
        <TrackPicker />
        <KeyFigures />
        <PaceSettings />
        <TrackTimeline />
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <TrackPath />
          <aside className="xl:sticky xl:top-24" aria-label="Study week">
            <StudyWeek />
          </aside>
        </div>
        <StudyRules />
      </div>
    </Page>
  );
}
