import { FileText, FlaskConical, Globe, NotebookPen, Sparkles, Video } from "lucide-react";

const tips = [
  {
    icon: FlaskConical,
    title: "Evals with real numbers",
    text: "A small test set you built and a table of results: accuracy, recall@k or pass rate, compared across models or versions.",
  },
  {
    icon: FileText,
    title: "A README with an architecture diagram",
    text: "What it does, one diagram of how a request flows through it, and one command to run it locally.",
  },
  {
    icon: Video,
    title: "A two-minute demo video",
    text: "Most reviewers will never clone the repo. Show the main flow and one hard case, with your voice over it.",
  },
  {
    icon: NotebookPen,
    title: "An honest write-up of failures",
    text: "What broke, what error analysis showed and what you would fix next. Owning the gaps reads as senior.",
  },
  {
    icon: Globe,
    title: "A deployed link",
    text: "Something people can click and try. Put rate limits and a spending cap on it first.",
  },
];

/** Advice card: what turns a project into a portfolio piece. Static content. */
export function ProjectTips() {
  return (
    <section aria-labelledby="tips-title" className="overflow-hidden rounded-2xl bg-side text-white ring-1 ring-white/5">
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
        <div>
          <span className="grid size-11 place-items-center rounded-xl bg-brand text-brand-ink" aria-hidden>
            <Sparkles size={20} />
          </span>
          <h2 id="tips-title" className="mt-4 text-2xl leading-tight font-bold tracking-tight">
            What makes a portfolio project stand out
          </h2>
          <p className="mt-2 text-side-fg">Lots of people have a chatbot repo. Few can show it works, explain how and say where it fails.</p>
        </div>
        <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {tips.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-brand" aria-hidden>
                <Icon size={18} />
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-side-fg">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
