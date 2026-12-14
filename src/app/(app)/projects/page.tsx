import type { Metadata } from "next";
import { ArtBlocks } from "@/components/illustrations";
import { Page, PageHero } from "@/components/ui";
import { portfolioProjects } from "@/components/projects/data";
import { ProjectTips } from "@/components/projects/project-tips";
import { LearningProjects, PortfolioGallery, ProjectStats } from "@/components/projects/projects-view";

export const metadata: Metadata = {
  title: "Projects",
  description: "The portfolio you build on the Applied AI Engineer track, with acceptance criteria for every project.",
};

export default function ProjectsPage() {
  return (
    <Page>
      <PageHero eyebrow="Real world projects" title="Portfolio projects" tag={`${portfolioProjects.length} projects`} art={<ArtBlocks />}>
        Built one after another across the track. Each has acceptance criteria: tick them as you meet them and the project counts as complete.
      </PageHero>
      <div className="space-y-10">
        <ProjectStats />
        <PortfolioGallery />
        <ProjectTips />
        <LearningProjects />
      </div>
    </Page>
  );
}
