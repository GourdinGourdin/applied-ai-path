import { Lightbulb } from "lucide-react";
import { Card } from "@/components/ui";

const tips = [
  { formula: "QPS = requests per day ÷ 86,400", note: "A day has 86,400 seconds. 1M requests a day is about 12 per second on average." },
  { formula: "Peak ≈ 3–5 × average", note: "Traffic bunches into working hours. Size capacity and rate limits for the peak, budget for the average." },
  { formula: "Tokens per day = requests × (input + output tokens)", note: "Then cost = tokens × price per token. Input and output are priced differently, so keep them apart." },
  { formula: "GPU memory = parameters × bytes per parameter + KV cache", note: "An 8B model at 16-bit is about 16 GB of weights, about 4–5 GB at 4-bit. The KV cache grows with context length and concurrent requests." },
  { formula: "Vector storage = chunks × dimensions × 4 bytes", note: "1M chunks of 1,536-dimension float32 embeddings is about 6 GB before index overhead." },
];

export function EnvelopeTips() {
  return (
    <Card className="p-5 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-brand-ink">
          <Lightbulb size={20} aria-hidden />
        </span>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Back-of-envelope tips</h2>
          <p className="text-sm text-muted">Round numbers, say them out loud, and keep going.</p>
        </div>
      </div>
      <ul className="mt-6 grid gap-x-8 gap-y-5 md:grid-cols-2">
        {tips.map((t) => (
          <li key={t.formula} className="min-w-0">
            <code className="inline-block rounded-lg bg-surface-2 px-2.5 py-1 font-mono text-[13px] font-semibold [overflow-wrap:anywhere]">{t.formula}</code>
            <p className="mt-2 text-sm leading-relaxed text-muted">{t.note}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
