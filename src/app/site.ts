/** Production origin: the base for canonical URLs, the sitemap and social cards (previews point here too). */
export const SITE_URL = "https://applied-ai-path.vercel.app";

/** Every indexable top-level route. Course pages are added from the curriculum in sitemap.ts. */
export const SITE_ROUTES = ["/", "/dashboard", "/track", "/courses", "/practice", "/system-design", "/projects", "/resources"] as const;
