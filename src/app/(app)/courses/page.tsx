import type { Metadata } from "next";
import { courses } from "@/data/courses";
import { Page, PageHero } from "@/components/ui";
import { ArtLoop } from "@/components/illustrations";
import { CourseCatalog } from "@/components/course/catalog";

export const metadata: Metadata = {
  title: "Courses",
  description: `All ${courses.length} courses in the applied AI engineer track: hand-picked resources, exercises, portfolio projects and self-tests, from Python foundations to AI system design and interviews.`,
  alternates: { canonical: "/courses" },
};

export default function CoursesPage() {
  return (
    <Page>
      <PageHero title="Courses" tag="Hands-on learning" art={<ArtLoop />}>
        All {courses.length} courses in the applied AI engineer track, from orientation to the job hunt. Each pairs hand-picked resources with exercises and a self-test, and most end in a portfolio project.
      </PageHero>
      <CourseCatalog />
    </Page>
  );
}
