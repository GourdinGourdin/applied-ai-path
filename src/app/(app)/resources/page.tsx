import type { Metadata } from "next";
import { courses } from "@/data/courses";
import { ArtShelf } from "@/components/illustrations";
import { Page, PageHero } from "@/components/ui";
import { Budget } from "@/components/resources/budget";
import { ResourceLibrary } from "@/components/resources/library";
import { StayCurrent } from "@/components/resources/news";
import { Programs } from "@/components/resources/programs";
import { BootcampVerdict } from "@/components/resources/verdict";

export const metadata: Metadata = {
  title: "Resources",
  description: "Every resource in the Applied AI Engineer track, the programs worth paying for, a realistic budget and where to keep up.",
  alternates: { canonical: "/resources" },
};

const sections = [
  { href: "#verdict", label: "Bootcamps" },
  { href: "#programs", label: "Programs" },
  { href: "#budget", label: "Budget" },
  { href: "#library", label: "Library" },
  { href: "#news", label: "Stay current" },
];

const resourceCount = courses.reduce((a, c) => a + c.res.length, 0);

export default function ResourcesPage() {
  return (
    <Page>
      <PageHero eyebrow="Library" title="Resources and programs" tag={`${resourceCount} resources`} art={<ArtShelf />}>
        Every course, doc and book the track uses in one searchable library, what is worth paying for (very little) and where to keep up after you finish.
      </PageHero>
      <nav aria-label="On this page" className="-mt-2 mb-8">
        <ul className="flex flex-wrap gap-2">
          {sections.map((s) => (
            <li key={s.href}>
              <a href={s.href} className="inline-flex h-10 items-center rounded-md bg-surface-2 px-3.5 text-[15px] font-semibold text-fg transition-colors hover:bg-surface-3">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-10">
        <BootcampVerdict />
        <Programs />
        <Budget />
        <ResourceLibrary />
        <StayCurrent />
      </div>
    </Page>
  );
}
