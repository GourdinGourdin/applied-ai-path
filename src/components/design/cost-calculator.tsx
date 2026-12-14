"use client";
import { useEffect, useId, useState } from "react";
import { Info, RotateCcw } from "lucide-react";
import { Button, Card, Eyebrow, cn } from "@/components/ui";
import { costExample } from "@/data/raw";
import { DAYS_PER_MONTH, PEAK_FACTOR, SECONDS_PER_DAY, computeCost, defaultCostInputs, fmtCompact, fmtNum, fmtPrice, fmtRate, fmtUsd, fmtUsdSmall, type CostInputs } from "./cost";

type Key = keyof CostInputs;
interface Field {
  key: Key;
  label: string;
  step: number;
  hint?: string;
  prefix?: string;
  suffix?: string;
  max?: number;
}

/** Upper bounds are generous but finite, so no input combination can push a result to Infinity or NaN. */
const groups: { title: string; note?: string; fields: Field[] }[] = [
  {
    title: "Traffic",
    fields: [
      { key: "dailyUsers", label: "Daily active users", step: 1000, max: 1_000_000_000, suffix: "users" },
      { key: "conversationsPerUser", label: "Conversations per user", step: 1, max: 1000, suffix: "a day" },
      { key: "turnsPerConversation", label: "Turns per conversation", step: 1, max: 1000, suffix: "turns", hint: "Each turn is one model request" },
    ],
  },
  {
    title: "Tokens per request",
    fields: [
      { key: "inputTokens", label: "Input tokens", step: 100, max: 10_000_000, suffix: "tokens" },
      { key: "outputTokens", label: "Output tokens", step: 50, max: 10_000_000, suffix: "tokens" },
      { key: "cachedPrefixTokens", label: "Cached prefix tokens", step: 100, max: 10_000_000, suffix: "tokens", hint: "System prompt, tools and examples repeated on every request" },
    ],
  },
  {
    title: "Prices",
    note: "Example prices from 2026, not a quote. Check your provider's pricing page for current rates.",
    fields: [
      { key: "largeIn", label: "Large model input", step: 0.25, max: 1000, prefix: "$", suffix: "per 1M tokens" },
      { key: "largeOut", label: "Large model output", step: 0.25, max: 1000, prefix: "$", suffix: "per 1M tokens" },
      { key: "smallIn", label: "Small model input", step: 0.05, max: 1000, prefix: "$", suffix: "per 1M tokens" },
      { key: "smallOut", label: "Small model output", step: 0.05, max: 1000, prefix: "$", suffix: "per 1M tokens" },
    ],
  },
  {
    title: "Optimizations",
    fields: [
      { key: "cachedDiscount", label: "Cached input price", step: 0.05, max: 1, suffix: "× input price", hint: "Fraction of the normal input price, from 0 to 1" },
      { key: "routedShare", label: "Routed to the small model", step: 5, max: 100, suffix: "%", hint: "Share of requests the router sends to the small model" },
    ],
  },
];
const fields = groups.flatMap((g) => g.fields);

/** Form values are strings so a field can be cleared while typing. routedShare is edited as a percentage. */
const toForm = (x: CostInputs) => Object.fromEntries(fields.map((f) => [f.key, String(f.key === "routedShare" ? Math.round(x.routedShare * 100) : x[f.key])])) as Record<Key, string>;
const defaults = toForm(defaultCostInputs);

function parse(f: Field, raw: string) {
  const n = raw.trim() === "" ? NaN : Number(raw);
  const valid = Number.isFinite(n) && n >= 0 && (f.max === undefined || n <= f.max);
  const value = Number.isFinite(n) ? Math.min(Math.max(n, 0), f.max ?? Infinity) : 0;
  return { valid, value };
}

function NumberField({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const { valid } = parse(field, value);
  const describedBy = [field.hint && `${id}-hint`, !valid && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm leading-snug font-semibold">
        {field.label}
      </label>
      <div
        className={cn(
          "mt-1.5 flex h-11 items-center rounded-md border bg-surface transition-colors focus-within:[outline-offset:2px] focus-within:[outline:2px_solid_var(--focus)]",
          valid ? "border-line hover:border-line-strong" : "border-bad",
        )}
      >
        {field.prefix && (
          <span aria-hidden className="pl-3 text-muted">
            {field.prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={field.max}
          step={field.step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!valid || undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-full w-full min-w-0 flex-1 bg-transparent px-3 text-[15px] tabular-nums !outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
            field.prefix && "pl-1",
          )}
        />
        {field.suffix && (
          <span aria-hidden className="flex shrink-0 items-center self-stretch border-l border-line px-3 text-[13px] whitespace-nowrap text-muted">
            {field.suffix}
          </span>
        )}
      </div>
      {field.hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs leading-snug text-muted">
          {field.hint}
        </p>
      )}
      {!valid && (
        <p id={`${id}-error`} className="mt-1 text-xs font-medium text-bad">
          {field.max !== undefined ? `Enter a number from 0 to ${fmtNum(field.max)}.` : "Enter a number of 0 or more."}
        </p>
      )}
    </div>
  );
}

/** Baseline in ink, caching in a lighter ink, routing (the recommendation) in the accent. Dark theme swaps the inks for light neutrals so they show on navy. */
const barTone = ["bg-ink dark:bg-fg/85", "bg-ink-3 dark:bg-muted", "bg-accent"];

/** Interactive version of the worked cost estimate for a support assistant. */
export function CostCalculator() {
  const [form, setForm] = useState<Record<Key, string>>(defaults);
  const set = (k: Key) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const parsed = Object.fromEntries(fields.map((f) => [f.key, parse(f, form[f.key]).value])) as unknown as CostInputs;
  const x: CostInputs = { ...parsed, routedShare: parsed.routedShare / 100 };
  const r = computeCost(x);
  const pristine = fields.every((f) => form[f.key] === defaults[f.key]);

  const rows = [r.baseline, r.caching, r.routing].map((sc, i) => ({ label: costExample[i]?.[0] ?? "", ...sc }));
  const max = Math.max(...rows.map((row) => row.monthly), 1e-9);
  const pct = (v: number) => `${fmtNum(v * 100, 1)}%`;
  /** Rounded % difference from baseline, or null when the baseline is $0 and a percentage means nothing. */
  const pctOfBaseline = (diff: number) => (r.baseline.monthly > 0 ? Math.round((Math.abs(diff) / r.baseline.monthly) * 100) : diff === 0 ? 0 : null);
  const vsBaseline = (monthly: number) => {
    const diff = r.baseline.monthly - monthly;
    const p = pctOfBaseline(diff);
    if (diff === 0) return "Same as baseline";
    return p === null ? "Above baseline" : `${p}% ${diff > 0 ? "below" : "above"} baseline`;
  };
  const routingDiff = r.baseline.monthly - r.routing.monthly;
  const routingPct = pctOfBaseline(routingDiff);

  // Announce the totals once typing pauses, not on every keystroke.
  const summary = `Monthly cost: baseline ${fmtUsd(r.baseline.monthly)}, with caching ${fmtUsd(r.caching.monthly)}, with routing ${fmtUsd(r.routing.monthly)}.`;
  const [announced, setAnnounced] = useState(summary);
  useEffect(() => {
    const t = window.setTimeout(() => setAnnounced(summary), 800);
    return () => window.clearTimeout(t);
  }, [summary]);

  const formulas = [
    `requests/day = ${fmtNum(x.dailyUsers)} users × ${fmtNum(x.conversationsPerUser, 2)} conversations × ${fmtNum(x.turnsPerConversation, 2)} turns = ${fmtNum(r.requestsPerDay)}`,
    `average req/s = ${fmtNum(r.requestsPerDay)} ÷ ${fmtNum(SECONDS_PER_DAY)} ≈ ${fmtRate(r.avgRps)}; peak ≈ ${PEAK_FACTOR} × ${fmtRate(r.avgRps)} ≈ ${fmtRate(r.peakRps)}`,
    `baseline per request = (${fmtNum(x.inputTokens)} × ${fmtPrice(x.largeIn)} + ${fmtNum(x.outputTokens)} × ${fmtPrice(x.largeOut)}) ÷ 1M = ${fmtUsdSmall(r.baseline.perRequest)}`,
    `with caching = (${fmtNum(r.cached)} × ${fmtPrice(x.largeIn)} × ${fmtNum(x.cachedDiscount, 3)} + ${fmtNum(r.uncached)} × ${fmtPrice(x.largeIn)} + ${fmtNum(x.outputTokens)} × ${fmtPrice(x.largeOut)}) ÷ 1M = ${fmtUsdSmall(r.caching.perRequest)}`,
    `small model, cached = (${fmtNum(r.cached)} × ${fmtPrice(x.smallIn)} × ${fmtNum(x.cachedDiscount, 3)} + ${fmtNum(r.uncached)} × ${fmtPrice(x.smallIn)} + ${fmtNum(x.outputTokens)} × ${fmtPrice(x.smallOut)}) ÷ 1M = ${fmtUsdSmall(r.smallReq)}`,
    `with routing = ${pct(1 - x.routedShare)} × ${fmtUsdSmall(r.caching.perRequest)} + ${pct(x.routedShare)} × ${fmtUsdSmall(r.smallReq)} = ${fmtUsdSmall(r.routing.perRequest)}`,
    `daily = per request × ${fmtNum(r.requestsPerDay)}; monthly = daily × ${DAYS_PER_MONTH}`,
  ];

  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <Card className="min-w-0">
          <form className="p-5 sm:p-6" noValidate onSubmit={(e) => e.preventDefault()} aria-labelledby="cost-inputs-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Eyebrow>{pristine ? "Worked example" : "Your own numbers"}</Eyebrow>
                <h3 id="cost-inputs-title" className="mt-0.5 text-lg font-bold tracking-tight">
                  Assumptions
                </h3>
              </div>
              <Button variant="secondary" size="sm" className="h-10" onClick={() => setForm(defaults)}>
                <RotateCcw size={16} aria-hidden /> Reset to example
              </Button>
            </div>
            <div className="mt-2 divide-y divide-line">
              {groups.map((g) => (
                <fieldset key={g.title} className="min-w-0 py-5 last:pb-0">
                  <legend className="eyebrow">{g.title}</legend>
                  {g.note && <p className="mt-1 text-xs leading-snug text-muted">{g.note}</p>}
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    {g.fields.map((f) => (
                      <div key={f.key} className="min-w-0">
                        <NumberField field={f} value={form[f.key]} onChange={set(f.key)} />
                        {f.key === "routedShare" && (
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={Math.round(x.routedShare * 100)}
                            onChange={(e) => set("routedShare")(e.target.value)}
                            aria-label="Share routed to the small model"
                            aria-valuetext={`${Math.round(x.routedShare * 100)}%`}
                            className="mt-1 h-10 w-full cursor-pointer accent-[var(--accent)]"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
            {r.prefixClamped && (
              <p className="mt-5 flex gap-2 rounded-md bg-warn/10 p-3 text-sm text-warn">
                <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
                The cached prefix is larger than the input, so the estimate caches the whole input ({fmtNum(x.inputTokens)} tokens).
              </p>
            )}
          </form>
        </Card>

        <Card className="min-w-0 p-5 sm:p-6 xl:sticky xl:top-24">
          <Eyebrow>Results · {DAYS_PER_MONTH}-day month</Eyebrow>
          <h3 className="mt-0.5 text-lg font-bold tracking-tight">Monthly cost</h3>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {announced}
          </p>
          <dl className="mt-4 grid grid-cols-3 divide-x divide-line rounded-md border border-line">
            {[
              ["Requests a day", fmtCompact(r.requestsPerDay)],
              ["Avg req/s", fmtRate(r.avgRps)],
              [`Peak, ~${PEAK_FACTOR}×`, fmtRate(r.peakRps)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 px-3 py-2.5">
                <dt className="text-xs leading-snug text-muted">{label}</dt>
                <dd className="mt-0.5 truncate text-lg font-bold tracking-tight tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-5 space-y-4">
            {rows.map((row, i) => (
              <li key={row.label}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                  <span className="font-semibold">{row.label}</span>
                  <span className="min-w-0 tabular-nums [overflow-wrap:anywhere]">
                    <span className="text-base font-bold">{fmtUsd(row.monthly)}</span>
                    <span className="text-muted">/mo</span>
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                  <div className={cn("h-full rounded-full transition-[width] duration-300", barTone[i])} style={{ width: `${(row.monthly / max) * 100}%` }} />
                </div>
                <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs text-muted tabular-nums [overflow-wrap:anywhere]">
                  <span className="min-w-0">{fmtUsd(row.daily)} a day</span>
                  <span>{i === 0 ? "Everything on the large model" : vsBaseline(row.monthly)}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-center gap-4 rounded-lg bg-surface-2 p-4">
            <div className="shrink-0 text-3xl font-bold tracking-tight text-accent-text tabular-nums">{routingPct === null ? "–" : `${routingPct}%`}</div>
            <div className="min-w-0 text-sm leading-snug [overflow-wrap:anywhere]">
              <div className="font-semibold">{routingDiff === 0 ? "Same as baseline" : routingDiff > 0 ? "Below baseline" : "Above baseline"} with caching and routing</div>
              <div className="text-muted tabular-nums">
                {fmtUsd(Math.abs(routingDiff))} {routingDiff >= 0 ? "saved" : "extra"} a month
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-5 sm:p-6">
        <Eyebrow>How it&apos;s calculated</Eyebrow>
        <ol className="mt-3 space-y-1.5 rounded-md bg-surface-2 p-4 font-mono text-[13px] leading-relaxed [overflow-wrap:anywhere]">
          {formulas.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        <div className="mt-4 grid gap-3 text-sm leading-relaxed text-muted md:grid-cols-2">
          <p className="flex gap-2">
            <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
            <span>Prices are examples from 2026, not a quote from any provider&apos;s current price list. Cached input is billed at the fraction above; the extra charge some providers add for cache writes is ignored.</span>
          </p>
          <p className="flex gap-2">
            <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
            <span>
              In the interview, name the quality metric you would watch while routing, such as the eval pass rate or escalation rate on requests sent to the small model, and the level that would make you route less.
            </span>
          </p>
        </div>
      </Card>
    </div>
  );
}
