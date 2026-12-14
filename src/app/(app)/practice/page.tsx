import type { Metadata } from "next";
import { ClipboardCheck, ListChecks, Play, Route } from "lucide-react";
import { ArtCards } from "@/components/illustrations";
import { InterviewLoop } from "@/components/practice/interview-loop";
import { PracticeStats } from "@/components/practice/practice-stats";
import { PracticeWorkspace } from "@/components/practice/practice-workspace";
import { TakeHomes } from "@/components/practice/take-homes";
import { Button, Page, PageHero, SectionTitle } from "@/components/ui";
import { allQuestions } from "@/lib/curriculum";
import { interviewLoop } from "@/data/content";

export const metadata: Metadata = {
  title: "Interview practice",
  description: `${allQuestions.length} flashcard questions for applied AI engineer interviews, the typical interview loop and take-home briefs to practice on.`,
  alternates: { canonical: "/practice" },
};

export default function PracticePage() {
  return (
    <Page>
      <PageHero
        eyebrow="Interview prep"
        title="Interview practice"
        tag={`${allQuestions.length} questions`}
        art={<ArtCards />}
        actions={
          <>
            <Button href="#deck">
              <Play size={16} aria-hidden /> Start practising
            </Button>
            <Button href="#browse" variant="inverse">
              <ListChecks size={16} aria-hidden /> Browse all questions
            </Button>
          </>
        }
      >
        Drill the questions asked in applied AI engineer interviews, rate yourself honestly, then prepare for the {interviewLoop.length}-round loop and the take-home.
      </PageHero>
      <PracticeStats />
      <PracticeWorkspace />
      <section aria-labelledby="loop-title" className="mt-12">
        <SectionTitle
          icon={<Route size={20} aria-hidden className="text-muted" />}
          title={<span id="loop-title">The interview loop</span>}
          subtitle="What a typical applied AI engineer loop looks like, and how long each round takes."
        />
        <InterviewLoop />
      </section>
      <section aria-labelledby="take-home-title" className="mt-12">
        <SectionTitle
          icon={<ClipboardCheck size={20} aria-hidden className="text-muted" />}
          title={<span id="take-home-title">Take-home practice</span>}
          subtitle="Pick a brief, set a timer for the timebox and ship something you could defend."
        />
        <TakeHomes />
      </section>
    </Page>
  );
}
