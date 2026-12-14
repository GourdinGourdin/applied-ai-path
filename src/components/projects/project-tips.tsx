import { Lightbulb } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui";

const tips = [
  {
    title: "Evals with real numbers",
    text: "A small test set you built and a table of results: accuracy, recall@k or pass rate, compared across models or versions.",
  },
  {
    title: "A README with an architecture diagram",
    text: "What it does, one diagram of how a request flows through it, and one command to run it locally.",
  },
  {
    title: "A two-minute demo video",
    text: "Most reviewers will never clone the repo. Show the main flow and one hard case, with your voice over it.",
  },
  {
    title: "An honest write-up of failures",
    text: "What broke, what error analysis showed and what you would fix next. Owning the gaps reads as senior.",
  },
  {
    title: "A deployed link",
    text: "Something people can click and try. Put rate limits and a spending cap on it first.",
  },
];

/** What turns a project into a portfolio piece, as a numbered list. Static content. */
export function ProjectTips() {
  return (
    <section aria-labelledby="tips-title">
      <SectionTitle
        icon={<Lightbulb size={20} aria-hidden className="text-muted" />}
        title={<span id="tips-title">What makes a project stand out</span>}
        subtitle="Lots of people have a chatbot repo. Few can show it works, explain how and say where it fails."
      />
      <Card>
        <ol className="divide-y divide-line">
          {tips.map((t, i) => (
            <li key={t.title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 px-5 py-4 md:grid-cols-[2.5rem_18rem_minmax(0,1fr)] md:gap-x-6">
              <span className="text-sm font-bold text-muted tabular-nums" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-bold tracking-tight">{t.title}</h3>
              <p className="col-start-2 mt-0.5 text-[15px] text-muted md:col-start-3 md:mt-0">{t.text}</p>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
}
