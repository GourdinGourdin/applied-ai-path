import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Logo, LogoMark } from "@/components/app-shell";
import { Button, TextLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="flex h-16 items-center border-b border-line bg-surface px-4 sm:px-6">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <section aria-labelledby="nf-title" className="ink-lines w-full max-w-xl overflow-hidden rounded-xl bg-ink px-6 py-10 text-ink-fg sm:px-10 [--focus:var(--ink-fg)]">
          <LogoMark size={40} className="text-ink-fg" />
          <p className="eyebrow mt-6 !text-ink-muted">Error 404</p>
          <h1 id="nf-title" className="mt-2 text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">
            This page isn&apos;t on the track
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-muted sm:text-lg">The link may be old, or the course moved. Pick up where you left off instead.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button href="/dashboard">
              Go to dashboard <ArrowRight size={16} aria-hidden />
            </Button>
            <Button href="/courses" variant="inverse">
              Browse courses
            </Button>
          </div>
        </section>
        <TextLink href="/" className="mt-4 min-h-10">
          Back to the home page
        </TextLink>
      </main>
    </div>
  );
}
