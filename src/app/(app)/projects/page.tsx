import type { Metadata } from "next";
import { ArtBlocks } from "@/components/illustrations";
import { Page, PageHero } from "@/components/ui";
import { ProjectTips } from "@/components/projects/project-tips";
import { LearningProjects, PortfolioGallery, ProjectStats } from "@/components/projects/projects-view";

export const metadata: Metadata = {
  title: "Projects",
  description: "The portfolio you build on the Applied AI Engineer track, with acceptance criteria for every project.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <Page>
      <PageHero eyebrow="Real world projects" title="Portfolio projects" tag="Build to get hired" art={<ArtBlocks />}>
        Built one after another across the track. Link your GitHub repository and the site checks it against each project&apos;s acceptance criteria.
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
