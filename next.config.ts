import type { NextConfig } from "next";

// Fully static app: every page prerenders at build time and progress lives in the browser,
// so Cache Components (and partial prefetching, which builds on it) are left off.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
