# TESTS.md

## Automated test suite

**Test runner:** Vitest  
**Test command:** `npm test`  
**Reported test count:** 24 tests across 3 files.

Run the test suite before submitting:

```powershell
npm test
```

The expected test inventory is documented below. Update the test count and status if the actual test run differs.

## `tests/engine.test.ts` — Cost engine (13 tests)

1. Computes current monthly cost from list prices (hand-checked $7.00).
2. Never recommends a non-frontier model when the user says "must stay frontier".
3. **Lever savings telescope exactly and never double-count:** the sum of savings steps equals current cost minus optimized cost, and every step is non-negative.
4. Applies caching to the recommended model, not the model being replaced.
5. Prices batch traffic at the provider's batch rate.
6. Applies exactly the stated 20% committed-capacity discount to the remaining spend.
7. Handles zero requests without producing `NaN`.
8. Stays finite on very large workloads.
9. Excludes a line whose current model has no verified price.
10. Rejects invalid numbers instead of producing incorrect results.
11. Is honest when there is little to save and surfaces Meterline when there is significant potential savings.
12. Is deterministic and only prices models with complete pricing data.
13. Reports a savings range that brackets the expected value.

## `tests/intake.test.ts` — AI output validation and fallback (8 tests)

1. Accepts well-formed extraction output.
2. Rejects out-of-range or malformed fields.
3. Defaults null values, flags them as inferred, and never retains an unknown model ID.
4. Falls back when the API throws, showing an API failure/manual-form message.
5. Correctly classifies timeouts.
6. Falls back on invalid JSON and schema violations.
7. Parses JSON wrapped in a code fence.
8. Rejects invalid email addresses and normalizes valid ones in the lead form.

## `tests/security.test.ts` — Abuse protection (3 tests)

1. Blocks requests after the per-IP limit and recovers after the rate-limit window.
2. Refuses AI calls once the daily budget is reserved and never exceeds the configured cap.
3. Clamps the configured daily cap to $5.

## Not covered by automated tests

The following require manual verification:

- Live OpenAI API calls and model availability.
- Supabase database operations and report persistence.
- Resend email delivery.
- Browser UI behavior and responsive layouts.
- Lighthouse performance, accessibility, and best-practices scores.
- Public report privacy and sharing behavior.

Record actual manual test steps, outcomes, failures, and dates in `BUILD_LOG.md`.

## CI

GitHub Actions is expected to run the test suite on pushes to `main`. Verify the latest workflow run is successful before submission.

Do not describe tests or manual checks as passing unless they have actually been run and verified.