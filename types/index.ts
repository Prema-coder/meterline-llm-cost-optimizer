export const PROVIDERS = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const;
export type ProviderId = (typeof PROVIDERS)[number];

export const TASK_TYPES = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_REQS = ["frontier", "good_enough", "cheapest"] as const;
export type QualityReq = (typeof QUALITY_REQS)[number];

export type ModelClass = "flagship" | "mid" | "small";

export interface ModelPricing {
  id: string;
  provider: ProviderId;
  name: string;
  /** Position inside the provider's own line-up. */
  class: ModelClass;
  /** Capability tier used by the recommender: 1 lightweight, 2 balanced, 3 frontier-class. See MODEL_TIERS.md. */
  tier: 1 | 2 | 3;
  /** True only if the model may satisfy a "must stay frontier" requirement. */
  frontier: boolean;
  /** USD per 1M tokens. null = no verified price, the model is never recommended. */
  inputPerM: number | null;
  outputPerM: number | null;
  cacheReadPerM: number | null;
  /** Price per 1M tokens for a cache write / miss that populates the cache. null = no write premium. */
  cacheWritePerM: number | null;
  batchInputPerM: number | null;
  batchOutputPerM: number | null;
  batchCacheReadPerM: number | null;
  sourceUrl: string;
  checked: string;
  /** true = read from the provider's own pricing page. false = secondary source, flagged in the UI. */
  verified: boolean;
  caveat?: string;
}

export interface WorkloadLine {
  id: string;
  provider: ProviderId;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityReq;
  /** 0..1 share of input tokens that is a repeated prefix. */
  prefixShare: number;
  /** 0..1 share of requests that can wait up to 24h. */
  batchShare: number;
}

export interface Assumptions {
  cacheHitMax: number;
  cacheWarmRequestsPerMonth: number;
  routingMultiplier: number;
  committedDiscount: number;
  minPrefixTokens: number;
}

export interface LeverSteps {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committed: number;
}

export interface Alternative {
  modelId: string;
  provider: ProviderId;
  name: string;
  tierLabel: string;
  listMonthly: number;
  optimizedMonthly: number;
  savingsVsCurrent: number;
  tradeoff: string;
  verified: boolean;
}

export interface LineResultOk {
  status: "ok";
  lineId: string;
  currentModel: { id: string; provider: ProviderId; name: string; tierLabel: string };
  recommendedModel: { id: string; provider: ProviderId; name: string; tierLabel: string; verified: boolean };
  costs: {
    current: number;
    afterDowngrade: number;
    afterCaching: number;
    afterBatch: number;
    afterRouting: number;
    optimized: number;
  };
  steps: LeverSteps;
  routing: { share: number; toModelName: string | null };
  cacheHitRate: number;
  alternatives: Alternative[];
  reason: string;
}

export interface LineResultSkipped {
  status: "unpriced" | "invalid";
  lineId: string;
  message: string;
}

export type LineResult = LineResultOk | LineResultSkipped;

export type Verdict = "meterline" | "normal" | "low" | "efficient" | "empty";

export interface Report {
  lines: LineResult[];
  totals: {
    current: number;
    optimized: number;
    monthlySavings: number;
    annualSavings: number;
    savingsPct: number;
    byLever: LeverSteps;
    savingsExCommitted: number;
  };
  range: { low: number; expected: number; high: number };
  verdict: Verdict;
  assumptions: Assumptions;
  pricingVersion: string;
}
