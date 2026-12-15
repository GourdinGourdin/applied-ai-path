import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { courseBySlug, courses } from "@/data/courses";
import { lessonsByCourse } from "@/data/lessons";
import { outlineOf } from "@/lib/outline";
import { CourseView } from "@/components/course/course-view";

// Every course is prerendered; any other slug is a 404 without rendering anything.
export const dynamicParams = false;

export function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = courseBySlug(slug);
  if (!course) return { title: "Course not found" };
  return { title: course.t, description: course.summary, alternates: { canonical: `/courses/${course.slug}` } };
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = courseBySlug(slug);
  if (!course) notFound();
  return <CourseView slug={course.slug} outline={outlineOf(lessonsByCourse[course.id])} />;
}
