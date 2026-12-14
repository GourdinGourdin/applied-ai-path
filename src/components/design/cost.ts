// Back-of-envelope cost model for an LLM feature. Pure functions, shared by the calculator.
import { costAssumptions } from "@/data/content";

export interface CostInputs {
  dailyUsers: number;
  conversationsPerUser: number;
  turnsPerConversation: number;
  inputTokens: number;
  outputTokens: number;
  cachedPrefixTokens: number;
  /** $ per million tokens */
  largeIn: number;
  largeOut: number;
  smallIn: number;
  smallOut: number;
  /** cached input is billed at this fraction of the normal input price (0–1) */
  cachedDiscount: number;
  /** share of requests routed to the small model (0–1) */
  routedShare: number;
}

export const SECONDS_PER_DAY = 86_400;
export const DAYS_PER_MONTH = 30;
export const PEAK_FACTOR = 4;

export const defaultCostInputs: CostInputs = {
  dailyUsers: costAssumptions.dailyUsers,
  conversationsPerUser: costAssumptions.conversationsPerUser,
  turnsPerConversation: costAssumptions.turnsPerConversation,
  inputTokens: costAssumptions.inputTokens,
  outputTokens: costAssumptions.outputTokens,
  cachedPrefixTokens: costAssumptions.cachedPrefixTokens,
  largeIn: costAssumptions.large.input,
  largeOut: costAssumptions.large.output,
  smallIn: costAssumptions.small.input,
  smallOut: costAssumptions.small.output,
  cachedDiscount: costAssumptions.cachedDiscount,
  routedShare: costAssumptions.routedShare,
};

/**
 * Every request is one model call. Baseline sends everything to the large model.
 * Caching bills the cached prefix at cachedDiscount × the input price (cache-write surcharge ignored).
 * Routing sends routedShare of requests to the small model, with caching still on.
 */
export function computeCost(x: CostInputs) {
  const requestsPerDay = x.dailyUsers * x.conversationsPerUser * x.turnsPerConversation;
  const avgRps = requestsPerDay / SECONDS_PER_DAY;
  const peakRps = avgRps * PEAK_FACTOR;
  const cached = Math.min(x.cachedPrefixTokens, x.inputTokens);
  const uncached = x.inputTokens - cached;

  const perRequest = (inPrice: number, outPrice: number, withCache: boolean) =>
    ((withCache ? cached * inPrice * x.cachedDiscount + uncached * inPrice : x.inputTokens * inPrice) + x.outputTokens * outPrice) / 1e6;

  const baselineReq = perRequest(x.largeIn, x.largeOut, false);
  const cachedReq = perRequest(x.largeIn, x.largeOut, true);
  const smallReq = perRequest(x.smallIn, x.smallOut, true);
  const routedReq = (1 - x.routedShare) * cachedReq + x.routedShare * smallReq;

  const scenario = (perReq: number) => ({ perRequest: perReq, daily: perReq * requestsPerDay, monthly: perReq * requestsPerDay * DAYS_PER_MONTH });
  const baseline = scenario(baselineReq);
  const caching = scenario(cachedReq);
  const routing = scenario(routedReq);
  const below = (v: number) => (baseline.monthly > 0 ? 1 - v / baseline.monthly : 0);

  return {
    requestsPerDay,
    avgRps,
    peakRps,
    cached,
    uncached,
    prefixClamped: x.cachedPrefixTokens > x.inputTokens,
    smallReq,
    baseline,
    caching,
    routing,
    /** fraction below baseline, e.g. 0.645 */
    cachingSaving: below(caching.monthly),
    routingSaving: below(routing.monthly),
  };
}

const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd3 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumSignificantDigits: 3 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const fmtUsd = (n: number) => usd0.format(n);
/** Small amounts like $0.00975, to three significant digits. */
export const fmtUsdSmall = (n: number) => (n === 0 ? "$0" : usd3.format(n));
export const fmtCompact = (n: number) => compact.format(n);
export const fmtNum = (n: number, digits = 0) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
export const fmtRate = (n: number) => fmtNum(n, n < 100 ? 1 : 0);
/** $ price per million tokens, e.g. "$3" or "$0.25". */
export const fmtPrice = (n: number) => `$${fmtNum(n, 4)}`;
