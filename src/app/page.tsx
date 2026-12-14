import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { FaqSection, FinalCta, HowItWorks, PortfolioSection, RolesSection, SkillsSection, TrackSection } from "@/components/landing/sections";
import { brand } from "@/data/content";

export const metadata: Metadata = {
  openGraph: {
    title: "Applied AI Path: become an applied AI engineer",
    description: brand.tagline,
    type: "website",
  },
};

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-3 focus:font-semibold focus:text-brand-ink"
      >
        Skip to content
      </a>
      <LandingHeader />
      <main id="main">
        <Hero />
        <SkillsSection />
        <TrackSection />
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
