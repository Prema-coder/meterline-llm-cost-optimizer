import { getSupabase } from "@/lib/database/supabase";
import { getModel } from "@/lib/pricing/models";

/**
 * Daily LLM spend cap. We RESERVE the worst-case cost of a call before making it, so concurrent
 * requests cannot overshoot. Backed by a Postgres function (atomic) when Supabase is configured,
 * otherwise an in-memory counter (single instance, fine for local development).
 */
const memory = new Map<string, number>();

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Worst case: every input char is a token-ish unit and the model uses its full output allowance. */
export function worstCaseCostUsd(opts: { promptChars: number; maxOutputTokens: number; model: string }): number {
  const known = getModel(opts.model);
  // Unknown model: assume a conservative $2 in / $10 out per 1M tokens.
  const inPrice = known?.inputPerM ?? 2;
  const outPrice = known?.outputPerM ?? 10;
  const inputTokens = Math.ceil(opts.promptChars / 2.5);
  return (inputTokens * inPrice + opts.maxOutputTokens * outPrice) / 1e6;
}

export async function reserveBudget(amountUsd: number, capUsd: number): Promise<boolean> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db.rpc("reserve_ai_budget", { p_amount: amountUsd, p_cap: capUsd });
    if (error) return false; // fail closed: if we cannot prove there is budget, do not spend
    return data === true;
  }
  const key = today();
  const spent = memory.get(key) ?? 0;
  if (spent + amountUsd > capUsd) return false;
  memory.set(key, spent + amountUsd);
  return true;
}

export function resetMemoryBudget(): void {
  memory.clear();
}
