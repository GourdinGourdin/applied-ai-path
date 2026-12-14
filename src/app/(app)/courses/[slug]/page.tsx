import { notFound } from "next/navigation";
import { courseBySlug, courses } from "@/data/courses";
import { Page, PageHeader } from "@/components/ui";

export function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }));
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = courseBySlug(slug);
  if (!course) notFound();
  return (
    <Page>
      <PageHeader title={course.t} subtitle="Being built." />
    </Page>
  );
}
