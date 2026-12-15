"use client";
import Link from "next/link";
import { FolderGit2, Hammer } from "lucide-react";
import { TRACKS } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { criteriaIds, entryProgress, learningProjects as allLearningProjects, portfolioProjects as allPortfolioProjects, projectsFor } from "./data";
import { ProjectCard } from "./project-card";

/** Portfolio stats from completed acceptance criteria, as one card with dividers. */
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
  const allBuilt = ps.length > 0 && complete === ps.length;
  const xpEarned = ps.reduce((a, p) => a + p.xpEarned, 0);
  const xpTotal = ps.reduce((a, p) => a + p.xpTotal, 0);
  const stats = [
    { label: "Projects complete", value: `${complete} of ${portfolioProjects.length}`, sub: `${inProgress} in progress` },
    { label: "Criteria met", value: `${ticked} of ${total}`, sub: `${total ? Math.round((ticked / total) * 100) : 0}% of acceptance criteria` },
    { label: "Build time", value: `${hours} h`, sub: allBuilt ? "All built" : left >= 1 ? `About ${left} h to go` : "Under 1 h to go" },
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
        <div aria-hidden className="flex-1">
          <ProgressBar value={total ? ticked / total : 0} />
        </div>
        <span className="w-10 shrink-0 text-right text-sm font-semibold tabular-nums">{total ? Math.round((ticked / total) * 100) : 0}%</span>
      </div>
    </Card>
  );
}

const fullCriteria = allPortfolioProjects.reduce((a, e) => a + criteriaIds(e, "full").length, 0);

export function PortfolioGallery() {
  const s = useProgress();
  const track = s.prefs.track;
  const { portfolio: portfolioProjects } = projectsFor(track);
  const criteria = portfolioProjects.reduce((a, e) => a + criteriaIds(e, track).length, 0);
  return (
    <section aria-labelledby="portfolio-title">
      <SectionTitle
        icon={<FolderGit2 size={20} aria-hidden className="text-muted" />}
        title={<span id="portfolio-title">Portfolio projects</span>}
        subtitle={
          <>
            Built in order, each on top of the last. Link your GitHub repository and the site checks each criterion.
            {track === "sprint" && criteria < fullCriteria && (
              <>
                {" "}
                On the {TRACKS.sprint.name}, each project keeps its essential criteria ({criteria} of {fullCriteria}).
              </>
            )}
          </>
        }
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
  const track = s.prefs.track;
  const { learning: learningProjects } = projectsFor(track);
  const skipped = allLearningProjects.filter((e) => !learningProjects.some((x) => x.key === e.key));
  if (learningProjects.length === 0 && skipped.length === 0) return null;
  return (
    <section aria-labelledby="learning-projects-title">
      <SectionTitle
        icon={<Hammer size={20} aria-hidden className="text-muted" />}
        title={<span id="learning-projects-title">Learning projects</span>}
        subtitle="Smaller builds that make a concept click. Worth doing, but not the pieces you lead with."
      />
      {learningProjects.length > 0 && (
        <div className="grid items-start gap-4 md:grid-cols-2">
          {learningProjects.map((e, i) => (
            <ProjectCard key={e.key} entry={e} index={i} />
          ))}
        </div>
      )}
      {learningProjects.length === 0 && (
        <p className="rounded-lg bg-surface-2 px-5 py-4 text-[15px] text-muted">
          <span className="font-semibold text-fg">{skipped.map((e) => e.name).join(", ")}</span> {skipped.length === 1 ? "is" : "are"} only on the{" "}
          {TRACKS.full.name.toLowerCase()}; the {TRACKS[track].name} skips {skipped.length === 1 ? "it" : "them"} to save time. Switch tracks on the{" "}
          <Link href="/track" className="font-semibold text-link underline underline-offset-4">
            career track page
          </Link>{" "}
          to add {skipped.length === 1 ? "it" : "them"}.
        </p>
      )}
    </section>
  );
}
