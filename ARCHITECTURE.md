# ARCHITECTURE.md

## System diagram
```mermaid
flowchart LR
  U[Visitor browser] -->|plain-English text| X[/api/extract/]
  X --> RL{Rate limit + $5/day budget}
  RL -- blocked --> FB[Manual form fallback]
  RL -- ok --> O[OpenAI JSON mode]
  O --> V[Zod validation]
  V -- invalid --> FB
  V -- ok --> D[Editable draft lines, inferred flags]
  U -->|form| D
  D -->|user presses Calculate| E[Deterministic engine in the browser]
  E --> R[Results dashboard]
  R -->|Create link| P[/api/reports/]
  P -->|re-validate, recompute| E2[Same engine on server]
  E2 --> DB[(Supabase Postgres)]
  R -->|email| L[/api/leads/]
  L --> DB
  L --> M[Resend email]
  DB --> RP[/report/id server page + OG image/]
```

## Data flow: plain English to final report
1. Text (max 1,500 chars) goes to `/api/extract`, which applies a per-IP limit, reserves worst-case cost against the daily cap, and calls the model with JSON mode and a 15 s timeout.
2. The reply is parsed and validated by Zod. Any failure (timeout, bad JSON, schema) returns a typed result and the UI keeps the manual form.
3. Valid output becomes draft form lines; nulls get defaults and an "inferred" badge. The user edits.
4. "Calculate" runs `buildReport()` in the browser. No network, no AI.
5. "Create public link" posts the lines; the server validates with Zod, recomputes the report with the same engine, and stores a snapshot plus the workload rows. The client's numbers are never trusted.
6. `/report/[id]` is a server component that reads only workload and results columns. Emails and company names live in `leads`, which the page never queries.
7. `/report/[id]/opengraph-image` renders the savings figure for link previews.

## Why this stack
- **Next.js (App Router) + TypeScript:** one codebase for pages, API routes and the OG image; shared types between engine, API and UI; first-class Vercel deploy.
- **Pure TS engine:** runs identically in browser (instant results, what-if sliders) and server (trusted snapshot) and is trivially unit-testable.
- **Tailwind, no component kit:** the receipt layout is custom; fewer dependencies.
- **Supabase Postgres:** real SQL, RLS, and an atomic budget function. All access uses the service-role key server-side; RLS is on with no policies, so the anon key reads nothing.
- **Recharts:** accessible-enough SVG charts, with a hidden data table for screen readers.

## The cost engine
Lever order and why: model downgrade, caching, batch, routing, committed capacity. Each lever acts on what the previous one left, so savings telescope: `sum(steps) = current - optimized` (tested). Caching is computed on the *recommended* model, never the one being replaced. Candidate models must have a list price no higher than the current one, so "downgrade" is never negative. Assumptions (cache hit up to 90% scaled by volume, routing 40/30/20/15% by task, 20% committed discount, 1,024-token cache floor) live in `lib/calculations/assumptions.ts` and are shown in the UI.

## Keeping LLM cost and latency bounded
- 1,500-char input cap; 900-token output cap; JSON mode; one call per analysis; no retries.
- Cheap small model by default. Worst case per call is about $0.0006 at the default model's price.
- Per-IP limit (8/hour). Daily cap enforced by `reserve_ai_budget` in Postgres: the worst-case cost is reserved *before* the call, atomically, so concurrent requests cannot overshoot. Fails closed if the database errors. `AI_DAILY_CAP_USD` is clamped to $5.
- When the cap is hit the UI shows "Today's free AI budget is used up" and the form still works.
- 15 s timeout; the engine runs client-side so results never wait on the network.

## What I'd change for 10,000 reports a day
- Replace the in-memory limiter with Redis (Upstash) or a Postgres counter; today limits are per serverless instance.
- Reports are written once and read many times: cache `/report/[id]` and the OG image at the CDN (`s-maxage`, immutable per id) instead of `force-dynamic`.
- Batch the `workload_lines` insert into the `reports` row (jsonb) to halve writes; keep the table only if analytics need it.
- Move email to a queue (Supabase queue or Vercel cron) with retries; today it is inline.
- Add an index on `leads(created_at)`, partition `ai_usage`, and move price data to a versioned table so old reports keep their prices while the catalog updates.
- Pre-render the OG image on report creation and store it in object storage.
- At 10k/day (~0.12 reports/s average) the database is not the bottleneck; the LLM budget and abuse controls are.
