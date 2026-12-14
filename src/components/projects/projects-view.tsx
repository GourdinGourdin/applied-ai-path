"use client";
import { FolderGit2, Hammer } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { entryProgress, projectsFor } from "./data";
import { ProjectCard } from "./project-card";

/** Portfolio stats from ticked acceptance criteria, as one card with dividers. */
export function ProjectStats() {
  const s = useProgress();
  const { portfolio: portfolioProjects } = projectsFor(s.prefs.track);
  const ps = portfolioProjects.map((e) => entryProgress(e, s));
  const complete = ps.filter((p) => p.status === "complete").length;
  const inProgress = ps.filter((p) => p.status === "in-progress").length;
  const ticked = ps.reduce((a, p) => a + p.ticked, 0);
  const total = ps.reduce((a, p) => a + p.total, 0);
  const hours = ps.reduce((a, p) => a + p.hours, 0);
  const left = Math.round(ps.reduce((a, p) => a + p.hours * (1 - p.pct), 0));
  const xpEarned = ps.reduce((a, p) => a + p.xpEarned, 0);
  const xpTotal = ps.reduce((a, p) => a + p.xpTotal, 0);
  const stats = [
    { label: "Projects complete", value: `${complete} of ${portfolioProjects.length}`, sub: `${inProgress} in progress` },
    { label: "Criteria met", value: `${ticked} of ${total}`, sub: `${total ? Math.round((ticked / total) * 100) : 0}% of acceptance criteria` },
    { label: "Build time", value: `${hours} h`, sub: left > 0 ? `About ${left} h to go` : "All built" },
    { label: "Project XP", value: xpEarned.toLocaleString("en-US"), sub: `of ${xpTotal.toLocaleString("en-US")} XP` },
  ];
  return (
    <Card className="overflow-hidden">
      <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
        {stats.map((x) => (
          <div key={x.label} className="min-w-0 bg-surface p-4 sm:p-5">
            <dt className="eyebrow">{x.label}</dt>
            <dd className="mt-1.5 text-xl leading-tight font-bold tracking-tight tabular-nums">{x.value}</dd>
            <dd className="mt-1 text-[13px] text-muted">{x.sub}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center gap-4 border-t border-line px-4 py-3.5 sm:px-5">
        <span className="shrink-0 text-sm font-semibold">Portfolio progress</span>
        <ProgressBar value={total ? ticked / total : 0} className="flex-1" />
        <span className="w-10 shrink-0 text-right text-sm font-semibold tabular-nums">{total ? Math.round((ticked / total) * 100) : 0}%</span>
      </div>
    </Card>
  );
}

export function PortfolioGallery() {
  const s = useProgress();
  const { portfolio: portfolioProjects } = projectsFor(s.prefs.track);
  return (
    <section aria-labelledby="portfolio-title">
      <SectionTitle
        icon={<FolderGit2 size={20} aria-hidden className="text-muted" />}
        title={<span id="portfolio-title">Portfolio projects</span>}
        subtitle="Built in order, each on top of the last. Tick a criterion when your project really meets it."
      />
      <div className="grid items-start gap-4 md:grid-cols-2">
        {portfolioProjects.map((e, i) => (
          <ProjectCard key={e.key} entry={e} index={i} />
        ))}
      </div>
    </section>
  );
}

export function LearningProjects() {
  const s = useProgress();
  const { learning: learningProjects } = projectsFor(s.prefs.track);
  if (learningProjects.length === 0) return null;
  return (
    <section aria-labelledby="learning-projects-title">
      <SectionTitle
        icon={<Hammer size={20} aria-hidden className="text-muted" />}
        title={<span id="learning-projects-title">Learning projects</span>}
        subtitle="Smaller builds that make a concept click. Worth doing, but not the pieces you lead with."
      />
      <div className="grid items-start gap-4 md:grid-cols-2">
        {learningProjects.map((e, i) => (
          <ProjectCard key={e.key} entry={e} index={i} />
        ))}
      </div>
    </section>
  );
}
