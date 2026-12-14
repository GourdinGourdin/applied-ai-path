import type { Metadata } from "next";
import { Timer } from "lucide-react";
import { CostCalculator } from "@/components/design/cost-calculator";
import { DesignPractice } from "@/components/design/design-practice";
import { EnvelopeTips } from "@/components/design/envelope-tips";
import { TOTAL_MIN } from "@/components/design/framework";
import { FrameworkOverview } from "@/components/design/framework-overview";
import { Button, Page, PageHeader, SectionTitle } from "@/components/ui";
import { costAssumptions } from "@/data/content";

export const metadata: Metadata = {
  title: "System design",
  description: "A 45-minute framework for GenAI system design interviews, a timed mock interview, practice prompts and an interactive LLM cost estimate.",
};

export default function SystemDesignPage() {
  return (
    <Page>
      <PageHeader
        kicker="Interview prep"
        title="AI system design"
        subtitle="A repeatable framework for the design round, a timed mock interview and the back-of-envelope maths interviewers expect."
        actions={
          <Button href="#mock-interview">
            <Timer size={16} aria-hidden /> Start a mock interview
          </Button>
        }
      />
      <section aria-labelledby="framework-title">
        <SectionTitle
          title={<span id="framework-title">The {TOTAL_MIN}-minute framework</span>}
          subtitle="Spend your time where the signal is. Most of it goes on architecture, model choices and one deep dive."
        />
        <FrameworkOverview />
      </section>
      <DesignPractice />
      <section id="cost" aria-labelledby="cost-title" className="mt-14">
        <SectionTitle
          title={<span id="cost-title">Worked estimate: a support assistant</span>}
          subtitle={`${costAssumptions.dailyUsers.toLocaleString("en-US")} daily users chatting with a support assistant. Change any number to see what caching and routing save.`}
        />
        <CostCalculator />
      </section>
      <section className="mt-14">
        <EnvelopeTips />
      </section>
    </Page>
  );
}
