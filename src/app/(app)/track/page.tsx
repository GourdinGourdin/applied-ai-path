import type { Metadata } from "next";
import { Page } from "@/components/ui";
import { PaceSettings } from "@/components/track/pace-settings";
import { StudyRules, StudyWeek } from "@/components/track/study-week";
import { TrackHeader } from "@/components/track/track-header";
import { TrackPath } from "@/components/track/track-path";
import { TrackTimeline } from "@/components/track/track-timeline";

export const metadata: Metadata = {
  title: "Applied AI Engineer career track",
  description: "Your plan to become an applied AI engineer: pace, timeline, projected finish date and every course in order.",
};

export default function TrackPage() {
  return (
    <Page className="space-y-8 lg:space-y-10">
      <TrackHeader />
      <PaceSettings />
      <TrackTimeline />
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <TrackPath />
        <aside className="xl:sticky xl:top-24" aria-label="Study week">
          <StudyWeek />
        </aside>
      </div>
      <StudyRules />
    </Page>
  );
}
