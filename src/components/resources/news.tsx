import { ArrowUpRight } from "lucide-react";
import { news } from "@/data/content";
import { SectionTitle } from "@/components/ui";

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/** Blogs, newsletters and channels worth following, as link cards. */
export function StayCurrent() {
  return (
    <section id="news" aria-labelledby="news-title">
      <SectionTitle title={<span id="news-title">Stay current</span>} subtitle="The field moves monthly. Follow a few of these and skim the rest." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {news.map((n) => (
          <li key={n.url}>
            <a
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-fg/30 hover:shadow-[0_8px_30px_-14px_rgba(0,0,0,.3)]"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="font-bold tracking-tight">{n.name}</span>
                <ArrowUpRight size={18} aria-hidden className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
              </span>
              <span className="mt-1.5 text-sm text-muted">{n.note}</span>
              <span className="mt-auto pt-3 text-[13px] font-medium text-muted">{host(n.url)}</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
