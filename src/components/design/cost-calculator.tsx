"use client";
import { useId, useState } from "react";
import { Info, RotateCcw } from "lucide-react";
import { Button, Card, cn } from "@/components/ui";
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

const groups: { title: string; fields: Field[] }[] = [
  {
    title: "Traffic",
    fields: [
      { key: "dailyUsers", label: "Daily active users", step: 1000 },
      { key: "conversationsPerUser", label: "Conversations per user", step: 1, hint: "Per user, per day" },
      { key: "turnsPerConversation", label: "Turns per conversation", step: 1, hint: "Each turn is one model request" },
    ],
  },
  {
    title: "Tokens per request",
    fields: [
      { key: "inputTokens", label: "Input tokens", step: 100, suffix: "tokens" },
      { key: "outputTokens", label: "Output tokens", step: 50, suffix: "tokens" },
      { key: "cachedPrefixTokens", label: "Cached prefix tokens", step: 100, suffix: "tokens", hint: "System prompt, tools and examples repeated on every request" },
    ],
  },
  {
    title: "Prices, $ per million tokens",
    fields: [
      { key: "largeIn", label: "Large model input", step: 0.25, prefix: "$" },
      { key: "largeOut", label: "Large model output", step: 0.25, prefix: "$" },
      { key: "smallIn", label: "Small model input", step: 0.05, prefix: "$" },
      { key: "smallOut", label: "Small model output", step: 0.05, prefix: "$" },
    ],
  },
  {
    title: "Optimizations",
    fields: [
      { key: "cachedDiscount", label: "Cached input price", step: 0.05, max: 1, suffix: "× input", hint: "Fraction of the normal input price, from 0 to 1" },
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
      <label htmlFor={id} className="block text-sm leading-snug font-medium">
        {field.label}
      </label>
      <div className="relative mt-1.5">
        {field.prefix && (
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-muted">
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
            "h-11 w-full rounded-xl border bg-bg px-3 text-[15px] tabular-nums transition-colors [appearance:textfield] hover:border-fg/40 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
            field.prefix && "pl-7",
            field.suffix && (field.suffix.length > 2 ? "pr-20" : "pr-9"),
            valid ? "border-line" : "border-bad",
          )}
        />
        {field.suffix && (
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm text-muted">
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
          {field.max !== undefined ? `Enter a number from 0 to ${field.max}.` : "Enter a number of 0 or more."}
        </p>
      )}
    </div>
  );
}

const barTone = ["bg-muted/45", "bg-muted", "bg-fg"];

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
  const pctBelow = (v: number) => Math.round((1 - v / (r.baseline.monthly || 1)) * 100);
  const saving = Math.round(r.routingSaving * 100);
  const pct = (v: number) => `${fmtNum(v * 100, 1)}%`;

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
    <Card className="overflow-hidden">
      <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
        <form className="min-w-0 p-5 sm:p-6 lg:p-8" onSubmit={(e) => e.preventDefault()} aria-labelledby="cost-inputs-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 id="cost-inputs-title" className="text-lg font-bold tracking-tight">
                Assumptions
              </h3>
              <p className="text-sm text-muted">{pristine ? "Showing the worked example" : "Your own numbers"}</p>
            </div>
            <Button variant="secondary" onClick={() => setForm(defaults)}>
              <RotateCcw size={16} aria-hidden /> Reset to example
            </Button>
          </div>
          <div className="mt-5 space-y-7">
            {groups.map((g) => (
              <fieldset key={g.title} className="min-w-0">
                <legend className="text-sm font-bold">{g.title}</legend>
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
                          aria-label="Routed to the small model, slider"
                          aria-valuetext={`${Math.round(x.routedShare * 100)}%`}
                          className="mt-1 h-11 w-full cursor-pointer accent-fg"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          {r.prefixClamped && (
            <p className="mt-5 flex gap-2 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
              <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
              The cached prefix is larger than the input, so the estimate caches the whole input ({fmtNum(x.inputTokens)} tokens).
            </p>
          )}
        </form>

        <div className="min-w-0 border-t border-line bg-surface-2/40 p-5 sm:p-6 lg:p-8 xl:border-t-0 xl:border-l">
          <h3 className="text-lg font-bold tracking-tight">Results</h3>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {`Monthly cost: baseline ${fmtUsd(r.baseline.monthly)}, with caching ${fmtUsd(r.caching.monthly)}, with routing ${fmtUsd(r.routing.monthly)}.`}
          </p>
          <dl className="mt-4 grid grid-cols-3 gap-2">
            {[
              ["Requests a day", fmtCompact(r.requestsPerDay)],
              ["Average req/s", fmtRate(r.avgRps)],
              [`Peak req/s, ~${PEAK_FACTOR}×`, fmtRate(r.peakRps)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-xl border border-line bg-surface p-3">
                <dt className="text-xs leading-tight text-muted">{label}</dt>
                <dd className="mt-1 truncate text-xl font-bold tracking-tight tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          <h4 className="mt-6 text-sm font-semibold">Monthly cost ({DAYS_PER_MONTH} days)</h4>
          <ul className="mt-3 space-y-4">
            {rows.map((row, i) => (
              <li key={row.label}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                  <span className="font-medium">{row.label}</span>
                  <span className="tabular-nums">
                    <span className="text-base font-bold">{fmtUsd(row.monthly)}</span>
                    <span className="text-muted">/month</span>
                  </span>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                  <div className={cn("h-full rounded-full transition-[width] duration-300", barTone[i])} style={{ width: `${(row.monthly / max) * 100}%` }} />
                </div>
                <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs text-muted tabular-nums">
                  <span>{fmtUsd(row.daily)} a day</span>
                  <span>{i === 0 ? "Everything on the large model" : pctBelow(row.monthly) >= 0 ? `${pctBelow(row.monthly)}% below baseline` : `${-pctBelow(row.monthly)}% above baseline`}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl bg-brand p-5 text-brand-ink">
            <div className="text-4xl font-bold tracking-tight tabular-nums">{Math.abs(saving)}%</div>
            <div className="mt-1 font-semibold">{saving >= 0 ? "below baseline" : "above baseline"} with caching and routing</div>
            <div className="mt-0.5 text-sm opacity-80 tabular-nums">
              {fmtUsd(Math.abs(r.baseline.monthly - r.routing.monthly))} {saving >= 0 ? "saved" : "extra"} a month
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-line p-5 sm:p-6 lg:p-8">
        <h3 className="text-sm font-semibold">How it&apos;s calculated</h3>
        <ol className="mt-3 space-y-2 rounded-xl bg-surface-2 p-4 font-mono text-[13px] leading-relaxed [overflow-wrap:anywhere]">
          {formulas.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        <div className="mt-4 grid gap-3 text-sm leading-relaxed text-muted md:grid-cols-2">
          <p className="flex gap-2">
            <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
            <span>Prices are illustrative, not any provider&apos;s current list price. Cached input is billed at the fraction above; the extra charge some providers add for cache writes is ignored.</span>
          </p>
          <p className="flex gap-2">
            <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
            <span>
              In the interview, name the quality metric you would watch while routing, such as the eval pass rate or escalation rate on requests sent to the small model, and the level that would make you route less.
            </span>
          </p>
        </div>
      </div>
    </Card>
  );
}
