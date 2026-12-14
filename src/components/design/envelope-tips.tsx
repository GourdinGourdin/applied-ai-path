import { Lightbulb } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui";

const tips = [
  { term: "Requests per second", formula: "QPS = requests per day ÷ 86,400", note: "A day has 86,400 seconds. 1M requests a day is about 12 per second on average." },
  { term: "Peak traffic", formula: "Peak ≈ 3–5 × average", note: "Traffic bunches into working hours. Size capacity and rate limits for the peak, budget for the average." },
  { term: "Token volume", formula: "Tokens per day = requests × (input + output tokens)", note: "Then cost = tokens × price per token. Input and output are priced differently, so keep them apart." },
  { term: "GPU memory", formula: "GPU memory = parameters × bytes per parameter + KV cache", note: "An 8B model at 16-bit is about 16 GB of weights, about 4–5 GB at 4-bit. The KV cache grows with context length and concurrent requests." },
  { term: "Vector storage", formula: "Vector storage = chunks × dimensions × 4 bytes", note: "1M chunks of 1,536-dimension float32 embeddings is about 6 GB before index overhead." },
];

export function EnvelopeTips() {
  return (
    <>
      <SectionTitle
        icon={<Lightbulb size={20} aria-hidden className="text-muted" />}
        title={<span id="tips-title">Back-of-envelope tips</span>}
        subtitle="Round numbers, say them out loud, and keep going."
      />
      <Card className="overflow-hidden">
        <dl className="divide-y divide-line">
          {tips.map((t) => (
            <div key={t.term} className="grid gap-x-6 gap-y-1.5 px-5 py-4 md:grid-cols-[11rem_minmax(0,1fr)]">
              <dt className="eyebrow pt-0.5">{t.term}</dt>
              <dd className="min-w-0">
                <code className="inline-block rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-[13px] font-semibold [overflow-wrap:anywhere]">{t.formula}</code>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.note}</p>
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </>
  );
}
