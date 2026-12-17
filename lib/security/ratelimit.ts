/**
 * Fixed-window per-IP limiter held in memory.
 * Trade-off (also in README "Decisions"): on serverless each warm instance has its own counter, so the
 * effective limit is per instance. That is acceptable here because the hard cost control is the
 * database-backed daily budget in budget.ts, not this limiter. For 10k reports/day swap the Map for
 * Upstash Redis or a Postgres counter behind the same interface.
 */
export interface Limiter {
  check(key: string, now?: number): { allowed: boolean; remaining: number; retryAfterSec: number };
}

export function createLimiter(opts: { windowMs: number; max: number }): Limiter {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return {
    check(key, now = Date.now()) {
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + opts.windowMs });
        if (hits.size > 5000) {
          for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
        }
        return { allowed: true, remaining: opts.max - 1, retryAfterSec: 0 };
      }
      if (entry.count >= opts.max) {
        return { allowed: false, remaining: 0, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
      }
      entry.count += 1;
      return { allowed: true, remaining: opts.max - entry.count, retryAfterSec: 0 };
    },
  };
}

const HOUR = 60 * 60 * 1000;
export const limiters = {
  extract: createLimiter({ windowMs: HOUR, max: 8 }),
  leads: createLimiter({ windowMs: HOUR, max: 5 }),
  reports: createLimiter({ windowMs: HOUR, max: 20 }),
};

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
