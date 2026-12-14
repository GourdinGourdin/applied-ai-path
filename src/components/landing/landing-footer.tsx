import Link from "next/link";
import { Logo } from "@/components/app-shell";
import { brand } from "@/data/content";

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
      { href: "/projects", label: "Projects" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/resources", label: "Resources" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="sm:col-span-3 lg:col-span-1">
            <Logo />
            <p className="mt-4 max-w-sm text-[15px] text-muted">{brand.tagline}</p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-sm font-semibold">{col.title}</h2>
              <ul className="mt-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-10 items-center text-[15px] text-muted hover:text-fg hover:underline hover:underline-offset-4">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-[13px] text-muted md:flex-row md:justify-between md:gap-8">
          <p className="max-w-2xl">
            Courses, books, videos and other resources linked from {brand.name} belong to their owners. We link to them; we don&apos;t host or resell them.
          </p>
          <p className="shrink-0">Free to use. Progress is stored in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
