import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono } from "next/font/google";
import { brand } from "@/data/content";
import { SITE_URL } from "./site";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const description =
  "A free, project-based career track to become an applied AI engineer: LLM APIs, evals, RAG, agents and MCP, production, fine-tuning, AI system design and interview prep.";

// Pages set their own title, description and canonical URL. Open Graph and Twitter fill their
// title and description from those, and take the image from opengraph-image.tsx. A page that
// sets its own `openGraph` replaces this whole object (and drops that image), so pages don't.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Applied AI Path: become an applied AI engineer", template: "%s · Applied AI Path" },
  description,
  applicationName: brand.name,
  openGraph: { type: "website", siteName: brand.name, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

// Matches --surface, the colour of the top bar, in each theme.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffbf3" },
    { media: "(prefers-color-scheme: dark)", color: "#122035" },
  ],
};

// Runs before first paint: a saved choice wins, otherwise the system setting. Without it dark-theme
// users would see the cream theme until hydration.
const themeScript = `try{var t=localStorage.getItem("aap-theme");if(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full bg-bg text-fg">{children}</body>
    </html>
  );
}
