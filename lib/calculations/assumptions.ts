import type { Assumptions, QualityReq, TaskType } from "@/types";

/**
 * Every number the engine assumes rather than reads from a price list lives here,
 * and is repeated in the results UI ("assumption ledger") and in ARCHITECTURE.md.
 */
export const DEFAULT_ASSUMPTIONS: Assumptions = {
  // Best-case share of the repeated prefix that is served from cache.
  cacheHitMax: 0.9,
  // Provider caches expire after minutes. Below this volume (one request per 5 min on average)
  // the hit rate scales down linearly: 30 days * 24 h * 12 five-minute slots.
  cacheWarmRequestsPerMonth: 8640,
  // Multiplier on ROUTABLE_SHARE. The what-if slider changes this.
  routingMultiplier: 1,
  // Meterline committed capacity: flat 20% off the spend that is left after the other levers.
  committedDiscount: 0.2,
  // Providers only cache prefixes above a minimum length (1,024 tokens is the common floor).
  minPrefixTokens: 1024,
};

/** Share of traffic a router can safely send to a small model, by task. Judgement, see ARCHITECTURE.md. */
export const ROUTABLE_SHARE: Record<TaskType, number> = {
  chat: 0.4,
  rag: 0.3,
  code: 0.2,
  agentic: 0.15,
  summarisation: 0,
  classification: 0,
};

export const MAX_ROUTED_SHARE = 0.8;

/** Minimum capability tier for "good enough is fine". */
export const MIN_TIER_GOOD: Record<TaskType, number> = {
  classification: 2,
  summarisation: 2,
  chat: 2,
  rag: 2,
  code: 2,
  agentic: 2,
};

/** Minimum capability tier for "cheapest that works". */
export const MIN_TIER_CHEAPEST: Record<TaskType, number> = {
  classification: 1,
  summarisation: 1,
  chat: 1,
  rag: 1,
  code: 2,
  agentic: 2,
};

/** Easy tasks get one tier of headroom: a lightweight model is a mid-tier performer on them. */
export const EASY_TASKS: TaskType[] = ["classification", "summarisation"];

export function requiredFloor(quality: QualityReq, task: TaskType): number {
  if (quality === "frontier") return 3;
  return quality === "good_enough" ? MIN_TIER_GOOD[task] : MIN_TIER_CHEAPEST[task];
}

export const LOW_SAVINGS_USD = 50;
export const HIGH_SAVINGS_USD = 1000;
