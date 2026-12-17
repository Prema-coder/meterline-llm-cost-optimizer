# Billtrim — free LLM cost audit

Billtrim turns a description of your LLM workload into an itemized bill: what you pay today, which cheaper models meet your quality bar, which pricing levers you are missing, and the monthly and annual savings, with a shareable report link. It is built for engineers and founders whose API bill grew after they picked one model at launch, and it doubles as a lead tool for Meterline (a fictional company created for this assignment).

**Live app:** _add your deployed URL_  ·  **Demo video:** _add link_

## Screenshots
_Add at least three real screenshots (landing, optimizer with inferred fields, results dashboard, public report). I did not generate any._

## Quick start
```bash
npm install
cp .env.example .env.local   # all keys are optional for local use
npm run dev                  # http://localhost:3000
npm run lint && npm run typecheck && npm test
```
Without keys: the form and results work; AI intake says it is switched off; sharing and email show "storage is not configured".

### Full setup
1. **Supabase:** create a project, run `supabase/migrations/0001_init.sql` in the SQL editor. Copy the project URL and the *service role* key (server only).
2. **OpenAI:** create a key. Set a hard monthly limit on the OpenAI dashboard as well. The in-app cap is $5/day.
3. **Resend:** create a key and verify a sending domain (or use the default `onboarding@resend.dev` sender for testing).
4. **Deploy on Vercel:** import the repo, add the environment variables below, deploy. Set `NEXT_PUBLIC_SITE_URL` to the production URL, then redeploy.
5. Run Lighthouse on the deployed mobile URL and note the scores in BUILD_LOG.md.

### Environment variables
| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes in prod | absolute links, Open Graph |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | for sharing and leads | storage (server only) |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | for AI intake | plain-English extraction (default `gpt-6-luna`) |
| `AI_DAILY_CAP_USD` | no | LLM spend cap, clamped to 5 |
| `RESEND_API_KEY`, `EMAIL_FROM` | for email | report links |

## What is in the box
All six MVP features: multi-line workload form with persistence (6 providers, flagship/mid/small per provider where one exists), plain-English intake with schema validation and manual fallback, a deterministic cost engine, a results dashboard, lead capture with abuse protection, and shareable reports with a dynamic Open Graph image. See ARCHITECTURE.md, PRICING_SOURCES.md, MODEL_TIERS.md, PROMPTS.md and TESTS.md.

## Decisions
1. **Engine runs in the browser *and* on the server.** Instant results and what-if sliders; the server recomputes before storing so shared numbers cannot be forged. Cost: the catalog ships in the client bundle (it is public data anyway).
2. **Levers applied in a fixed order, each on what the last left.** Savings cannot be double-counted, and a test proves it. Cost: results depend on the order, so the order is documented and shown.
3. **Unverified prices are allowed but flagged, not hidden.** Groq's own page showed no prices, so its rows carry a "price unverified" badge. Cost: weaker claims for that provider; the alternative was dropping a required provider.
4. **In-memory rate limiting plus a database-backed daily budget.** The limiter is imperfect on serverless; the spend cap is atomic in Postgres and fails closed. Cost: a determined attacker can exceed the per-IP limit but not the $5 cap.
5. **Receipt-style results with a savings range.** One honest range (pessimistic to optimistic assumptions) instead of one confident number. Cost: a less punchy headline.

## Known gaps
Live OpenAI, Supabase and Resend calls and Lighthouse scores have not been run; bonus features are not built; no screenshots, demo video, customer conversations or build log are included; OpenAI/DeepSeek tier placements need source links (MODEL_TIERS.md).
