import Link from "next/link";
import { Logo } from "@/components/app-shell";
import { brand } from "@/data/content";
import { facts } from "./facts";

const columns = [
  {
    title: "Learn",
    links: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/track", label: "Career track" },
      { href: "/courses", label: "Courses" },
    ],
  },
  {
    title: "Practice",
    links: [
      { href: "/practice", label: "Interview practice" },
      { href: "/system-design", label: "System design" },
    ],
  },
  {
    title: "Apply",
    links: [
      { href: "/projects", label: "Projects" },
      { href: "/resources", label: "Resources" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
];

/** Ink footer: brand, link columns and the small print. */
export function LandingFooter() {
  return (
    <footer className="bg-ink text-ink-muted [--focus:var(--ink-fg)]">
      <div className="mx-auto w-full max-w-[1180px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="sm:col-span-3 lg:col-span-1">
            <Logo light />
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed">{brand.tagline}</p>
            <p className="mt-3 text-[13px]">
              {facts.courses} courses · {facts.projects} projects · {facts.questions} interview questions
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-labelledby={`footer-${col.title}`}>
              <h2 id={`footer-${col.title}`} className="eyebrow !text-ink-fg">
                {col.title}
              </h2>
              <ul className="mt-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-10 items-center text-[15px] transition-colors hover:text-ink-fg hover:underline hover:underline-offset-4">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-[13px] md:flex-row md:justify-between md:gap-8">
          <p className="max-w-2xl">
            Courses, books, videos and other resources linked from {brand.name} belong to their owners. We link to them; we don&apos;t host or resell them.
          </p>
          <p className="shrink-0">Free to use. Progress is stored in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
