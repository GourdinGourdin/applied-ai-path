import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/ui";
import { Budget } from "@/components/resources/budget";
import { ResourceLibrary } from "@/components/resources/library";
import { StayCurrent } from "@/components/resources/news";
import { Programs } from "@/components/resources/programs";
import { BootcampVerdict } from "@/components/resources/verdict";

export const metadata: Metadata = {
  title: "Resources",
  description: "Every resource in the Applied AI Engineer track, the programs worth paying for, a realistic budget and where to keep up.",
};

const sections = [
  { href: "#verdict", label: "Bootcamps" },
  { href: "#programs", label: "Programs" },
  { href: "#budget", label: "Budget" },
  { href: "#library", label: "Library" },
  { href: "#news", label: "Stay current" },
];

export default function ResourcesPage() {
  return (
    <Page className="space-y-10">
      <PageHeader
        kicker="Resources"
        title="Resources and programs"
        subtitle="Every course, doc and book the track uses in one searchable library, what is worth paying for (very little) and where to keep up after you finish."
      >
        <nav aria-label="On this page" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>
      <BootcampVerdict />
      <Programs />
      <Budget />
      <ResourceLibrary />
      <StayCurrent />
    </Page>
  );
}
