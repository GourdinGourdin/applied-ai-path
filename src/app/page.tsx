import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { CoursesSection, FaqSection, FinalCta, HowItWorks, PortfolioSection, RolesSection, StatsBand } from "@/components/landing/sections";

// Title and description are the root layout defaults; Open Graph and Twitter reuse them.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:inline-flex focus:h-10 focus:items-center focus:rounded-md focus:bg-ink focus:px-4 focus:font-semibold focus:text-ink-fg"
      >
        Skip to content
      </a>
      <LandingHeader />
      <main id="main" className="overflow-x-clip">
        <Hero />
        <StatsBand />
        <CoursesSection />
        <HowItWorks />
        <PortfolioSection />
        <RolesSection />
        <FaqSection />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  );
}
