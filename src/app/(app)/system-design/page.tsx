import type { Metadata } from "next";
import { Calculator, Timer, Workflow } from "lucide-react";
import { CostCalculator } from "@/components/design/cost-calculator";
import { DesignPractice } from "@/components/design/design-practice";
import { EnvelopeTips } from "@/components/design/envelope-tips";
import { TOTAL_MIN } from "@/components/design/framework";
import { FrameworkOverview } from "@/components/design/framework-overview";
import { ArtBlueprint } from "@/components/illustrations";
import { Button, Page, PageHero, SectionTitle } from "@/components/ui";
import { costAssumptions } from "@/data/content";

export const metadata: Metadata = {
  title: "System design",
  description: `A ${TOTAL_MIN}-minute framework for GenAI system design interviews, a timed mock interview, practice prompts and an interactive LLM cost estimate.`,
  alternates: { canonical: "/system-design" },
};

export default function SystemDesignPage() {
  return (
    <Page>
      <PageHero
        eyebrow="Interview prep"
        title="AI system design"
        tag={`${TOTAL_MIN}-minute framework`}
        art={<ArtBlueprint />}
        actions={
          <>
            <Button href="#mock-interview">
              <Timer size={16} aria-hidden /> Start a mock interview
            </Button>
            <Button href="#cost" variant="inverse">
              <Calculator size={16} aria-hidden /> Cost calculator
            </Button>
          </>
        }
      >
        A repeatable framework for the design round, a timed mock interview and the back-of-envelope maths interviewers expect.
      </PageHero>
      <section aria-labelledby="framework-title">
        <SectionTitle
          icon={<Workflow size={20} aria-hidden className="text-muted" />}
          title={<span id="framework-title">The {TOTAL_MIN}-minute framework</span>}
          subtitle="Spend your time where the signal is. Most of it goes on architecture, model choices and one deep dive."
        />
        <FrameworkOverview />
      </section>
      <DesignPractice />
      <section id="cost" aria-labelledby="cost-title" className="mt-12">
        <SectionTitle
          icon={<Calculator size={20} aria-hidden className="text-muted" />}
          title={<span id="cost-title">Worked estimate: a support assistant</span>}
          subtitle={`${costAssumptions.dailyUsers.toLocaleString("en-US")} daily users chatting with a support assistant. Change any number to see what caching and routing save.`}
        />
        <CostCalculator />
      </section>
      <section aria-labelledby="tips-title" className="mt-12">
        <EnvelopeTips />
      </section>
    </Page>
  );
}
