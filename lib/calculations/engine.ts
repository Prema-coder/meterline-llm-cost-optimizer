import { MODELS, PRICING_VERSION, tierLabel } from "@/lib/pricing/models";
import {
  DEFAULT_ASSUMPTIONS,
  EASY_TASKS,
  HIGH_SAVINGS_USD,
  LOW_SAVINGS_USD,
  MAX_ROUTED_SHARE,
  ROUTABLE_SHARE,
  requiredFloor,
} from "@/lib/calculations/assumptions";
import type {
  Alternative,
  Assumptions,
  LeverSteps,
  LineResult,
  LineResultOk,
  ModelPricing,
  Report,
  TaskType,
  Verdict,
  WorkloadLine,
} from "@/types";

/*
 * Lever order (each step is applied to the cost left by the previous step, so savings telescope
 * and can never be counted twice):
 *   0. current list price on the model the user runs today
 *   1. model downgrade        -> list price of the recommended model
 *   2. prompt caching         -> caching applied to the RECOMMENDED model, never the replaced one
 *   3. batch pricing          -> only on the share of requests that can wait 24h
 *   4. routing                -> easy requests go to a small model, the rest stay
 *   5. committed capacity     -> flat discount on whatever spend is left
 * Why this order: the model choice changes every later price, so it goes first. Caching is a
 * property of the prompt, batch of the delivery window, routing of the request mix, and the
 * volume discount is negotiated on the final bill.
 */

type PricedModel = ModelPricing & { inputPerM: number; outputPerM: number };

export function isPriced(m: ModelPricing): m is PricedModel {
  return m.inputPerM !== null && m.outputPerM !== null && Number.isFinite(m.inputPerM) && Number.isFinite(m.outputPerM);
}

export function taskCapability(m: ModelPricing, task: TaskType): number {
  return EASY_TASKS.includes(task) ? Math.min(3, m.tier + 1) : m.tier;
}

export function isEligible(m: ModelPricing, line: Pick<WorkloadLine, "taskType" | "quality">): boolean {
  if (!isPriced(m)) return false;
  if (line.quality === "frontier" && !m.frontier) return false;
  return taskCapability(m, line.taskType) >= requiredFloor(line.quality, line.taskType);
}

interface Stack {
  list: number;
  cached: number;
  batched: number;
  hitRate: number;
}

export function cacheHitRate(requestsPerMonth: number, a: Assumptions): number {
  if (requestsPerMonth <= 0) return 0;
  return a.cacheHitMax * Math.min(1, requestsPerMonth / a.cacheWarmRequestsPerMonth);
}

/** Monthly cost of `line` on model `m` after list -> caching -> batch. */
export function stack(m: PricedModel, line: WorkloadLine, a: Assumptions): Stack {
  const r = line.requestsPerMonth;
  const inTok = line.avgInputTokens;
  const outTok = line.avgOutputTokens;
  const listPer = (inTok * m.inputPerM + outTok * m.outputPerM) / 1e6;
  if (r <= 0) return { list: 0, cached: 0, batched: 0, hitRate: 0 };

  const prefixTok = inTok * line.prefixShare;
  const hit = cacheHitRate(r, a);
  const canCache = m.cacheReadPerM !== null && prefixTok >= a.minPrefixTokens;

  let cachedPer = listPer;
  if (canCache) {
    const effectivePerTok = hit * (m.cacheReadPerM as number) + (1 - hit) * (m.cacheWritePerM ?? m.inputPerM);
    const saving = (prefixTok * (m.inputPerM - effectivePerTok)) / 1e6;
    if (saving > 0) cachedPer = listPer - saving;
  }

  let batchPer = Number.POSITIVE_INFINITY;
  if (m.batchInputPerM !== null && m.batchOutputPerM !== null) {
    batchPer = (inTok * m.batchInputPerM + outTok * m.batchOutputPerM) / 1e6;
    if (canCache && m.batchCacheReadPerM !== null) {
      const cacheSaving = (prefixTok * hit * (m.batchInputPerM - m.batchCacheReadPerM)) / 1e6;
      if (cacheSaving > 0) batchPer -= cacheSaving;
    }
    batchPer = Math.max(0, batchPer);
  }

  const b = line.batchShare;
  const mixedPer = (1 - b) * cachedPer + b * Math.min(cachedPer, batchPer);
  return { list: r * listPer, cached: r * cachedPer, batched: r * mixedPer, hitRate: canCache ? hit : 0 };
}

function validLine(l: WorkloadLine): string | null {
  const nums = [l.requestsPerMonth, l.avgInputTokens, l.avgOutputTokens, l.prefixShare, l.batchShare];
  if (nums.some((n) => typeof n !== "number" || !Number.isFinite(n) || n < 0)) return "Numbers must be zero or greater.";
  if (l.prefixShare > 1 || l.batchShare > 1) return "Shares must be between 0% and 100%.";
  return null;
}

function tradeoff(m: PricedModel, current: ModelPricing, line: WorkloadLine): string {
  const parts: string[] = [];
  const cap = taskCapability(m, line.taskType);
  const curCap = taskCapability(current, line.taskType);
  if (cap < curCap) parts.push(`Lower capability tier for this task (${tierLabel(m)} vs ${tierLabel(current)}); run your own evals before switching.`);
  else parts.push("Same or higher capability tier for this task.");
  if (!m.verified) parts.push("Price is from a secondary source; verify it.");
  if (m.caveat && m.verified) parts.push(m.caveat);
  return parts.join(" ");
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function analyzeLine(line: WorkloadLine, a: Assumptions, catalog: ModelPricing[]): LineResult {
  const bad = validLine(line);
  if (bad) return { status: "invalid", lineId: line.id, message: bad };

  const current = catalog.find((m) => m.id === line.modelId && m.provider === line.provider);
  if (!current || !isPriced(current)) {
    return {
      status: "unpriced",
      lineId: line.id,
      message: `No verified price for ${current?.name ?? line.modelId}. This line is excluded from the totals.`,
    };
  }

  const cur = stack(current, line, a);

  // Candidates: the current model, plus eligible models whose list price is not higher (never an "upgrade").
  const candidates = catalog.filter(
    (m): m is PricedModel => isPriced(m) && (m.id === current.id || (isEligible(m, line) && stack(m, line, a).list <= cur.list + 1e-9)),
  );
  const scored = candidates.map((m) => ({ m, s: stack(m, line, a) }));
  scored.sort((x, y) => {
    if (Math.abs(x.s.batched - y.s.batched) > 1e-9) return x.s.batched - y.s.batched;
    if (x.m.id === current.id) return -1;
    if (y.m.id === current.id) return 1;
    return x.s.list - y.s.list || x.m.id.localeCompare(y.m.id);
  });
  const best = scored[0];

  const cost0 = cur.list;
  const cost1 = best.s.list;
  const cost2 = best.s.cached;
  const cost3 = best.s.batched;

  // Routing: easy requests to the cheapest small-enough model. Not allowed for "must stay frontier".
  let cost4 = cost3;
  let routedShare = 0;
  let routeTo: PricedModel | null = null;
  if (line.quality !== "frontier" && line.requestsPerMonth > 0) {
    const easyFloor = requiredFloor("cheapest", line.taskType);
    const routers = catalog
      .filter((m): m is PricedModel => isPriced(m) && m.tier < best.m.tier + 1 && taskCapability(m, line.taskType) >= easyFloor && m.id !== best.m.id)
      .map((m) => ({ m, s: stack(m, line, a) }))
      .sort((x, y) => x.s.batched - y.s.batched);
    const router = routers[0];
    const share = Math.min(MAX_ROUTED_SHARE, ROUTABLE_SHARE[line.taskType] * a.routingMultiplier);
    if (router && share > 0 && router.s.batched < cost3) {
      cost4 = (1 - share) * cost3 + share * router.s.batched;
      routedShare = share;
      routeTo = router.m;
    }
  }
  const cost5 = cost4 * (1 - a.committedDiscount);

  const steps: LeverSteps = {
    downgrade: cost0 - cost1,
    caching: cost1 - cost2,
    batch: cost2 - cost3,
    routing: cost3 - cost4,
    committed: cost4 - cost5,
  };

  const alternatives: Alternative[] = catalog
    .filter((m): m is PricedModel => isEligible(m, line) && m.id !== current.id)
    .map((m) => ({ m, s: stack(m, line, a) }))
    .sort((x, y) => x.s.batched - y.s.batched || x.m.id.localeCompare(y.m.id))
    .slice(0, 3)
    .map(({ m, s }) => ({
      modelId: m.id,
      provider: m.provider,
      name: m.name,
      tierLabel: tierLabel(m),
      listMonthly: s.list,
      optimizedMonthly: s.batched,
      savingsVsCurrent: cost0 - s.batched,
      tradeoff: tradeoff(m, current, line),
      verified: m.verified,
    }));

  const reasonParts: string[] = [];
  if (best.m.id !== current.id) {
    reasonParts.push(`${best.m.name} (${tierLabel(best.m)}) meets "${line.quality.replace("_", " ")}" for ${line.taskType} at a lower price.`);
  } else {
    reasonParts.push(`${current.name} is already the cheapest model that meets your quality bar.`);
  }
  if (steps.caching > 0.005) reasonParts.push(`Cache the repeated prefix (${Math.round(best.s.hitRate * 100)}% expected hit rate).`);
  if (steps.batch > 0.005) reasonParts.push(`Send the ${Math.round(line.batchShare * 100)}% of traffic that can wait through the batch API.`);
  if (routeTo) reasonParts.push(`Route ${Math.round(routedShare * 100)}% of easy requests to ${routeTo.name}.`);

  const ok: LineResultOk = {
    status: "ok",
    lineId: line.id,
    currentModel: { id: current.id, provider: current.provider, name: current.name, tierLabel: tierLabel(current) },
    recommendedModel: { id: best.m.id, provider: best.m.provider, name: best.m.name, tierLabel: tierLabel(best.m), verified: best.m.verified },
    costs: { current: cost0, afterDowngrade: cost1, afterCaching: cost2, afterBatch: cost3, afterRouting: cost4, optimized: cost5 },
    steps,
    routing: { share: routedShare, toModelName: routeTo?.name ?? null },
    cacheHitRate: best.s.hitRate,
    alternatives,
    reason: reasonParts.join(" "),
  };
  return ok;
}

function analyze(lines: WorkloadLine[], a: Assumptions, catalog: ModelPricing[]): LineResult[] {
  return lines.map((l) => analyzeLine(l, a, catalog));
}

function sumOk(results: LineResult[]) {
  const okLines = results.filter((r): r is LineResultOk => r.status === "ok");
  const byLever: LeverSteps = { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 };
  let current = 0;
  let optimized = 0;
  for (const r of okLines) {
    current += r.costs.current;
    optimized += r.costs.optimized;
    (Object.keys(byLever) as (keyof LeverSteps)[]).forEach((k) => (byLever[k] += r.steps[k]));
  }
  return { current, optimized, byLever };
}

function verdictFor(current: number, savings: number, exCommitted: number): Verdict {
  if (current <= 0) return "empty";
  if (savings > HIGH_SAVINGS_USD) return "meterline";
  if (savings < LOW_SAVINGS_USD) return "low";
  if (exCommitted / current < 0.05) return "efficient";
  return "normal";
}

export function buildReport(
  lines: WorkloadLine[],
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
  catalog: ModelPricing[] = MODELS,
): Report {
  const results = analyze(lines, assumptions, catalog);
  const { current, optimized, byLever } = sumOk(results);
  const monthlySavings = current - optimized;
  const savingsExCommitted = monthlySavings - byLever.committed;

  // Range: pessimistic and optimistic assumption presets, same deterministic engine.
  const lowA: Assumptions = { ...assumptions, cacheHitMax: assumptions.cacheHitMax * 0.6, routingMultiplier: assumptions.routingMultiplier * 0.5 };
  const highA: Assumptions = { ...assumptions, cacheHitMax: Math.min(0.97, assumptions.cacheHitMax * 1.05), routingMultiplier: assumptions.routingMultiplier * 1.5 };
  const lowT = sumOk(analyze(lines, lowA, catalog));
  const highT = sumOk(analyze(lines, highA, catalog));

  return {
    lines: results,
    totals: {
      current: round2(current),
      optimized: round2(optimized),
      monthlySavings: round2(monthlySavings),
      annualSavings: round2(monthlySavings * 12),
      savingsPct: current > 0 ? monthlySavings / current : 0,
      byLever,
      savingsExCommitted: round2(savingsExCommitted),
    },
    range: {
      low: round2(Math.min(lowT.current - lowT.optimized, monthlySavings)),
      expected: round2(monthlySavings),
      high: round2(Math.max(highT.current - highT.optimized, monthlySavings)),
    },
    verdict: verdictFor(current, monthlySavings, savingsExCommitted),
    assumptions,
    pricingVersion: PRICING_VERSION,
  };
}
