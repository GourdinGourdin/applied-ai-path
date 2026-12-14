import type { Metadata } from "next";
import { Route } from "lucide-react";
import { courses } from "@/data/courses";
import { Button, Page, PageHeader } from "@/components/ui";
import { CourseCatalog } from "@/components/course/catalog";

export const metadata: Metadata = {
  title: "Courses",
  description: `All ${courses.length} courses in the applied AI engineer track: hand-picked resources, exercises, portfolio projects and self-tests, from Python foundations to AI system design and interviews.`,
};

export default function CoursesPage() {
  return (
    <Page>
      <PageHeader
        kicker={`${courses.length} courses · Applied AI engineer track`}
        title="Courses"
        subtitle="Every course in the track, from orientation to the job hunt. Each pairs hand-picked resources with hands-on exercises and a self-test, and most end in a portfolio project."
        actions={
          <Button href="/track" variant="secondary">
            <Route size={16} /> View career track
          </Button>
        }
      />
      <CourseCatalog />
    </Page>
  );
}
