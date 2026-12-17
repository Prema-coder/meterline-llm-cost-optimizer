# TESTS.md

Run: `npm test` (Vitest). 24 tests in 3 files, all passing at the time of writing (run `npm test` yourself before submitting). CI runs them on every push to `main`.

## tests/engine.test.ts — cost engine (13)
1. computes current monthly cost from list prices (hand-checked $7.00)
2. never recommends a non-frontier model when the user says "must stay frontier"
3. **lever savings telescope exactly and never double-count** (sum of steps = current - optimized; every step >= 0)
4. applies caching to the recommended model, not the model being replaced
5. prices batch traffic at the provider's batch rate
6. applies exactly the stated 20% committed-capacity discount to the remaining spend
7. handles zero requests without NaN
8. stays finite on very large workloads
9. excludes a line whose current model has no verified price (missing pricing)
10. rejects invalid numbers instead of producing garbage
11. is honest when there is little to save, and surfaces Meterline when there is a lot
12. is deterministic and only prices models that have complete prices
13. reports a savings range that brackets the expected value

## tests/intake.test.ts — AI output validation and fallback (8)
1. accepts well-formed extraction output
2. rejects out-of-range or malformed fields
3. defaults nulls, flags them as inferred, and never keeps an unknown model id
4. falls back when the API throws (API failure, manual-form message)
5. classifies timeouts
6. falls back on invalid JSON and on schema violations
7. parses JSON wrapped in a code fence
8. rejects bad emails and normalises good ones (lead form)

## tests/security.test.ts — abuse protection (3)
1. blocks the request after the per-IP limit and recovers after the window
2. refuses AI calls once the daily budget is reserved, and never exceeds the cap
3. clamps the configured cap to $5 per day

## Not covered by automated tests
Live OpenAI, Supabase and Resend calls (no credentials during development), the browser UI, and Lighthouse scores. Verify those manually and record results in BUILD_LOG.md.
