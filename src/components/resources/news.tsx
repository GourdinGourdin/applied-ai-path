import { ArrowUpRight, Newspaper } from "lucide-react";
import { news } from "@/data/content";
import { SectionTitle } from "@/components/ui";

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/** Blogs, newsletters and channels worth following, as compact link cards. */
export function StayCurrent() {
  return (
    <section id="news" aria-labelledby="news-title" className="scroll-mt-24">
      <SectionTitle
        icon={<Newspaper size={20} aria-hidden className="text-muted" />}
        title={<span id="news-title">Stay current</span>}
        subtitle="The field moves monthly. Follow a few of these and skim the rest."
      />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {news.map((n) => (
          <li key={n.url}>
            <a
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col rounded-lg border border-line bg-surface p-4 shadow-card transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-lift"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="eyebrow truncate">{host(n.url)}</span>
                <ArrowUpRight size={16} aria-hidden className="shrink-0 text-muted group-hover:text-fg" />
              </span>
              <span className="mt-1 font-bold tracking-tight group-hover:underline group-hover:underline-offset-4">{n.name}</span>
              <span className="mt-1 text-sm text-muted">{n.note}</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
