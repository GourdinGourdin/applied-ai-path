import type { MetadataRoute } from "next";
import { brand } from "@/data/content";

// Hex is allowed here: the manifest is read by the browser, outside the app's CSS. Values mirror the paper theme.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: brand.name,
    short_name: "AI Path",
    description: "A free, project-based career track to become an applied AI engineer.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#f5efe3",
    theme_color: "#fffbf3",
    categories: ["education"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
