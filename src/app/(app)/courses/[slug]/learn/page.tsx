import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { courseBySlug, courses } from "@/data/courses";
import { lessonsByCourse } from "@/data/lessons";
import { CoursePlayer } from "@/components/player/course-player";
import { Page } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]/learn">): Promise<Metadata> {
  const { slug } = await params;
  const course = courseBySlug(slug);
  if (!course) return { title: "Course not found" };
  return { title: `Learn: ${course.t}`, description: `Lessons, videos and quizzes for ${course.t}.`, alternates: { canonical: `/courses/${course.slug}/learn` } };
}

export default async function LearnPage({ params }: PageProps<"/courses/[slug]/learn">) {
  const { slug } = await params;
  const course = courseBySlug(slug);
  if (!course) notFound();
  return (
    // useSearchParams (?ch=) needs a Suspense boundary in a prerendered page.
    <Page>
      <Suspense>
        <CoursePlayer slug={course.slug} lessons={lessonsByCourse[course.id]} />
      </Suspense>
    </Page>
  );
}
