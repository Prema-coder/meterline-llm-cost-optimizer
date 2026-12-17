# PRICING_SOURCES.md

Every price in `lib/pricing/models.ts`, USD per 1M tokens. All read on **2026-12-16** unless noted. Short-context / standard-tier rates. Re-check before any launch: several of these have dated promotions.

## OpenAI
Source: https://developers.openai.com/api/docs/pricing (Standard and Batch tables) — checked 2026-12-16
- gpt-6.3-astra: input $8 / output $40 — cache read $0.40, 30-min cache write $10 — batch $4 / $20, batch cache read $0.20
- gpt-6.2-sol: $2 / $10 — read $0.10, write $2.50 — batch $1 / $5, read $0.05
- gpt-6.1-terra: $1 / $5 — read $0.05, write $1.25 — batch $0.50 / $2.50, read $0.025
- gpt-6-luna: $0.10 / $0.50 — read $0.01, write $0.125 — batch $0.05 / $0.25, read $0.005
- Prompts over 272K input tokens bill at long-context rates (not modelled).

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Fable 5.2 (`claude-fable-5-2`): $8 / $40 — 5m cache write $10, cache read $0.20 — batch $4 / $20
- Claude Opus 5.5 (`claude-opus-5-5`): $4 / $20 — write $5, read $0.20 — batch $2 / $10
- Claude Sonnet 5.5 (`claude-sonnet-5-5`): $2 / $10 — write $2.50, read $0.10 — batch $1 / $5
- Claude Haiku 5.5 (`claude-haiku-5-5`): $0.10 / $0.50 for prompts up to 100K tokens (5x above) — write $0.125, read $0.01 — batch $0.05 / $0.25
- Batch cache-read prices are derived: the page states caching multipliers stack with the 50% batch discount, so batch read = 0.5 x read.

## Google Gemini
Source: https://ai.google.dev/gemini-api/docs/pricing (served as https://aistudio.google.com/docs/pricing.md) — checked 2026-12-16
- gemini-4-carbon: $4 / $20 — implicit cache read $0.20 — batch $2 / $10, cache $0.10
- gemini-4-neon: $3 / $15 — cache $0.15 — batch $1.50 / $7.50, cache $0.075
- gemini-4-hydrogen: $1.50 / $7.50 — cache $0.075 — batch $0.75 / $3.75, cache $0.0375
- gemini-3.5-flash-lite: $0.30 / $2.50 — cache $0.03 (+ $1.00 per 1M tokens per hour storage, not modelled) — batch $0.15 / $1.25, cache $0.015
- From 12 Jan 2027, cache writes on Gemini 4 models cost 1.25x input (not modelled; the page warns of it).

## Mistral
Source: https://docs.mistral.ai/inference/pricing and https://docs.mistral.ai/models/pricing — checked 2026-12-16
- mistral-large-4: $0.70 / $2.10 — cached input $0.07
- mistral-medium-3.5: $1.50 / $7.50 — cached $0.15
- mistral-small-4: $0.15 / $0.60 — cached $0.015 (mistral.ai's marketing page shows $0.10 / $0.30; the docs value is used)
- ministral-3-3b: $0.10 / $0.10
- Mistral lists a Batch mode, but no batch rate was readable on the official pages, so **no batch lever is modelled for Mistral**.
- Third-party articles quote Large 4 at $1.36 / $4.18 or $2 / $6; the official docs value is used.

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Since 16 Aug 2026 pricing has peak and off-peak rates. **List price in this tool = peak**; the **batch lever = off-peak** (deferrable traffic can run off-peak).
- deepseek-flash (V4.1 Flash): peak $0.30 in / $1.20 out, cache hit $0.006 — off-peak $0.15 / $0.60, hit $0.003
- deepseek-v4-pro: peak $1.32 / $3.96, hit $0.044 — off-peak $0.66 / $1.98, hit $0.022
- DeepSeek has two current models, so there is no separate "smallest" tier.

## Groq (hosted open-weight) — NOT officially verified
Groq's own pricing page (https://groq.com/pricing) no longer lists rates when fetched on 2026-12-16. These values come from third-party summaries of Groq's docs and are flagged `verified: false`; the UI shows "price unverified" and the notes tell users to check.
- openai/gpt-oss-120b: $0.15 / $0.60 — cached input 50% off ($0.075) per https://groq.com/blog/gpt-oss-improvements-prompt-caching-and-lower-pricing — batch 50% off
- llama-3.3-70b-versatile: $0.59 / $0.79 — batch 50% off
- llama-3.1-8b-instant: $0.05 / $0.08 — batch 50% off
- Secondary sources disagree on GPT-OSS 20B ($0.075/$0.30 vs $0.10/$0.50), so it is excluded.
- **Action before submitting:** open console.groq.com/docs/models, confirm these three rows, then set `verified: true`.
