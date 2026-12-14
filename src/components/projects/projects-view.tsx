"use client";
import { Clock, ListChecks, Trophy, Zap } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { SectionTitle, StatTile } from "@/components/ui";
import { entryProgress, learningProjects, portfolioProjects } from "./data";
import { ProjectCard } from "./project-card";

/** Portfolio stats from ticked acceptance criteria. */
export function ProjectStats() {
  const s = useProgress();
  const ps = portfolioProjects.map((e) => entryProgress(e, s));
  const complete = ps.filter((p) => p.status === "complete").length;
  const inProgress = ps.filter((p) => p.status === "in-progress").length;
  const ticked = ps.reduce((a, p) => a + p.ticked, 0);
  const total = ps.reduce((a, p) => a + p.total, 0);
  const hours = ps.reduce((a, p) => a + p.hours, 0);
  const left = Math.round(ps.reduce((a, p) => a + p.hours * (1 - p.pct), 0));
  const xpEarned = ps.reduce((a, p) => a + p.xpEarned, 0);
  const xpTotal = ps.reduce((a, p) => a + p.xpTotal, 0);
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <StatTile icon={<Trophy size={16} aria-hidden />} label="Projects complete" value={`${complete} of ${portfolioProjects.length}`} sub={`${inProgress} in progress`} />
      <StatTile icon={<ListChecks size={16} aria-hidden />} label="Criteria met" value={`${ticked} of ${total}`} sub={`${total ? Math.round((ticked / total) * 100) : 0}% of acceptance criteria`} />
      <StatTile icon={<Clock size={16} aria-hidden />} label="Build time" value={`${hours} h`} sub={left > 0 ? `About ${left} h to go` : "All built"} />
      <StatTile icon={<Zap size={16} aria-hidden />} label="Project XP" value={xpEarned.toLocaleString("en-US")} sub={`of ${xpTotal.toLocaleString("en-US")} XP`} />
    </div>
  );
}

export function PortfolioGallery() {
  return (
    <section aria-labelledby="portfolio-title">
      <SectionTitle
        title={<span id="portfolio-title">Portfolio projects</span>}
        subtitle="Built in order, each on top of the last. Tick a criterion when your project really meets it."
      />
      <div className="grid items-start gap-5 md:grid-cols-2">
        {portfolioProjects.map((e, i) => (
          <ProjectCard key={e.key} entry={e} index={i} />
        ))}
      </div>
    </section>
  );
}

export function LearningProjects() {
  if (learningProjects.length === 0) return null;
  return (
    <section aria-labelledby="learning-projects-title">
      <SectionTitle
        title={<span id="learning-projects-title">Learning projects</span>}
        subtitle="Smaller builds that make a concept click. Worth doing, but not the pieces you lead with."
      />
      <div className="grid items-start gap-5 md:grid-cols-2">
        {learningProjects.map((e, i) => (
          <ProjectCard key={e.key} entry={e} index={i} />
        ))}
      </div>
    </section>
  );
}
