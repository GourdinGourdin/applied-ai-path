import type { Metadata } from "next";
import { Play } from "lucide-react";
import { InterviewLoop } from "@/components/practice/interview-loop";
import { PracticeStats } from "@/components/practice/practice-stats";
import { PracticeWorkspace } from "@/components/practice/practice-workspace";
import { TakeHomes } from "@/components/practice/take-homes";
import { Button, Page, PageHeader, SectionTitle } from "@/components/ui";
import { allQuestions } from "@/lib/curriculum";

export const metadata: Metadata = {
  title: "Interview practice",
  description: "Flashcard practice for applied AI engineer interviews, the typical interview loop and take-home briefs to practice on.",
};

export default function PracticePage() {
  return (
    <Page>
      <PageHeader
        kicker="Interview prep"
        title="Interview practice"
        subtitle={`Drill ${allQuestions.length} questions asked in applied AI engineer interviews, then prepare for the full loop and the take-home.`}
        actions={
          <Button href="#deck">
            <Play size={16} aria-hidden /> Start practicing
          </Button>
        }
      />
      <PracticeStats />
      <PracticeWorkspace />
      <section aria-labelledby="loop-title" className="mt-14">
        <SectionTitle title={<span id="loop-title">The interview loop</span>} subtitle="What a typical applied AI engineer loop looks like, and how long each round takes." />
        <InterviewLoop />
      </section>
      <section aria-labelledby="take-home-title" className="mt-14">
        <SectionTitle title={<span id="take-home-title">Take-home practice</span>} subtitle="Pick a brief, set a timer for the timebox and ship something you could defend." />
        <TakeHomes />
      </section>
    </Page>
  );
}
