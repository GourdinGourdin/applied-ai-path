import type { MetadataRoute } from "next";
import { courses } from "@/data/courses";
import { SITE_ROUTES, SITE_URL } from "./site";

// No lastModified: the build date would claim every page changed on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...SITE_ROUTES, ...courses.map((c) => `/courses/${c.slug}`)];
  return paths.map((path) => ({ url: path === "/" ? SITE_URL : `${SITE_URL}${path}` }));
}
