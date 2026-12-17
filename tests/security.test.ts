import { beforeEach, describe, expect, it } from "vitest";
import { reserveBudget, resetMemoryBudget, worstCaseCostUsd } from "@/lib/security/budget";
import { getEnv, resetEnvCache } from "@/lib/security/env";
import { createLimiter } from "@/lib/security/ratelimit";

describe("abuse protection", () => {
  beforeEach(() => resetMemoryBudget());

  it("blocks the request after the per-IP limit and recovers after the window", () => {
    const l = createLimiter({ windowMs: 1000, max: 2 });
    expect(l.check("ip", 0).allowed).toBe(true);
    expect(l.check("ip", 1).allowed).toBe(true);
    expect(l.check("ip", 2).allowed).toBe(false);
    expect(l.check("other", 2).allowed).toBe(true);
    expect(l.check("ip", 1500).allowed).toBe(true);
  });

  it("refuses AI calls once the daily budget is reserved, and never exceeds the cap", async () => {
    const cost = worstCaseCostUsd({ promptChars: 4500, maxOutputTokens: 900, model: "gpt-6-luna" });
    let allowed = 0;
    for (let i = 0; i < 20_000; i++) if (await reserveBudget(cost, 5)) allowed++;
    expect(allowed * cost).toBeLessThanOrEqual(5 + 1e-9);
    expect(allowed).toBeGreaterThan(1000);
    expect(await reserveBudget(cost, 5)).toBe(false);
  });

  it("clamps the configured cap to $5 per day", () => {
    process.env.AI_DAILY_CAP_USD = "500";
    resetEnvCache();
    expect(getEnv().AI_DAILY_CAP_USD).toBe(5);
    delete process.env.AI_DAILY_CAP_USD;
    resetEnvCache();
  });
});
