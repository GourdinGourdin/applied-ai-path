import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/ui";
import { portfolioProjects } from "@/components/projects/data";
import { ProjectTips } from "@/components/projects/project-tips";
import { LearningProjects, PortfolioGallery, ProjectStats } from "@/components/projects/projects-view";

export const metadata: Metadata = {
  title: "Projects",
  description: "The portfolio you build on the Applied AI Engineer track, with acceptance criteria for every project.",
};

export default function ProjectsPage() {
  return (
    <Page className="space-y-10">
      <PageHeader
        kicker="Portfolio"
        title="Projects"
        subtitle={`${portfolioProjects.length} portfolio projects, built one after another across the track. Each has acceptance criteria: tick them as you meet them and the project counts as complete.`}
      >
        <div className="mt-6">
          <ProjectStats />
        </div>
      </PageHeader>
      <PortfolioGallery />
      <ProjectTips />
      <LearningProjects />
    </Page>
  );
}
