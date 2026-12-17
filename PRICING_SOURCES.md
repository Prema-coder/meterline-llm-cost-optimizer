# PRICING_SOURCES.md

All prices are in USD per 1 million tokens unless otherwise stated.

**Pricing checked:** 2026-12-17  
**Scope:** Standard API rates, short-context pricing, unless noted. Prices and model availability can change; re-check official provider documentation before launch.

`verified: true` should mean that the exact model and displayed price were confirmed against an official provider source. A model's existence alone does not verify its price.

## OpenAI

**Official source:** https://developers.openai.com/api/docs/pricing  
**Checked:** 2026-12-17

Standard short-context prices:

| Model ID | Input | Output | Cached input | 30-minute cache write | Batch input | Batch output | Batch cached input |
|---|---:|---:|---:|---:|---:|---:|---:|
| `gpt-6.3-astra` | $8.00 | $40.00 | $0.40 | $10.00 | $4.00 | $20.00 | $0.20 |
| `gpt-6.2-sol` | $2.00 | $10.00 | $0.10 | $2.50 | $1.00 | $5.00 | $0.05 |
| `gpt-6.1-terra` | $1.00 | $5.00 | $0.05 | $1.25 | $0.50 | $2.50 | $0.025 |
| `gpt-6-luna` | $0.10 | $0.50 | $0.01 | $0.125 | $0.05 | $0.25 | $0.005 |

Notes:
- The catalog models standard short-context rates.
- Prompts above 272K input tokens may use different long-context rates; those rates are not modelled.
- The pricing page also lists a 12-hour cache-write option. Meterline currently models the 30-minute cache-write rate.
- Batch pricing is a separate processing option. Do not confuse it with prompt caching.
- Regional processing and other service-specific premiums are not modelled.

## Anthropic

**Official source:** https://platform.claude.com/docs/en/about-claude/pricing  
**Checked:** 2026-12-17

| Model ID | Input | Output | 5-minute cache write | Cached input | Batch input | Batch output |
|---|---:|---:|---:|---:|---:|---:|
| `claude-fable-5-2` | $8.00 | $40.00 | $10.00 | $0.20 | $4.00 | $20.00 |
| `claude-opus-5-5` | $4.00 | $20.00 | $5.00 | $0.20 | $2.00 | $10.00 |
| `claude-sonnet-5-5` | $2.00 | $10.00 | $2.50 | $0.10 | $1.00 | $5.00 |
| `claude-haiku-5-5` | $0.10 | $0.50 | $0.125 | $0.01 | $0.05 | $0.25 |

Notes:
- Haiku's listed base rates apply to prompts up to 100K tokens; higher-context pricing differs.
- Batch cache-read rates are derived by applying the documented 50% batch discount to the cache-read rate.
- Cache and batch discounts are not independent additive discounts. The calculation must apply the documented pricing multipliers correctly.

## Google Gemini

**Official source:** https://ai.google.dev/gemini-api/docs/pricing  
**Checked:** 2026-12-17

The following are the Gemini API rates recorded for this catalog:

| Model ID | Input | Output | Cached input | Batch input | Batch output | Batch cached input |
|---|---:|---:|---:|---:|---:|---:|
| `gemini-4-carbon` | $4.00 | $20.00 | $0.20 | $2.00 | $10.00 | $0.10 |
| `gemini-4-neon` | $3.00 | $15.00 | $0.15 | $1.50 | $7.50 | $0.075 |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.075 | $0.75 | $3.75 | $0.0375 |
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.03 | $0.15 | $1.25 | $0.015 |

Notes:
- These are intended to represent Gemini API pricing, not Google Cloud Model Garden pricing. The two products can have different rates.
- Flash-Lite also has a storage charge for cached content, recorded as $1.00 per 1 million tokens per hour in the source notes. This storage charge is not included in the current calculator.
- The pricing page announces a 1.25× input-price cache-write charge for Gemini 4 models beginning 2027-01-12. This is a future-dated change relative to this document's check date and is not included in the current calculation.
- Reconfirm each model's exact API model ID and pricing before launch. Do not use a Cloud Model Garden price to verify a Gemini API catalog entry.

## Mistral

**Official sources:**
- https://docs.mistral.ai/inference/pricing
- https://docs.mistral.ai/models/pricing

**Checked:** 2026-12-17

| Model ID | Input | Output | Cached input |
|---|---:|---:|---:|
| `mistral-large-4` | $0.70 | $2.10 | $0.07 |
| `mistral-medium-3.5` | $1.50 | $7.50 | $0.15 |
| `mistral-small-4` | $0.15 | $0.60 | $0.015 |
| `ministral-3-3b` | $0.10 | $0.10 | Not listed |

Notes:
- Large 4 and Small 4 rates above use the official documentation values, not third-party estimates or marketing-page figures.
- Medium 3.5 must be rechecked against a current official model-specific pricing source before being treated as verified. If the current official source does not show the exact rate, set `verified: false` until confirmed.
- Mistral offers batch processing, but a batch discount was not confirmed in the official pricing material reviewed for this catalog. No batch pricing is modelled.
- Do not infer a batch discount from another provider's pricing.

## DeepSeek

**Official sources:**
- https://api-docs.deepseek.com/quick_start/pricing
- https://www.deepseek.com/en/news/deepseek-v4-1-flash/

**Checked:** 2026-12-17

The official pricing page lists the following peak and off-peak rates:

| Model ID | Peak input | Peak output | Peak cache hit | Off-peak input | Off-peak output | Off-peak cache hit |
|---|---:|---:|---:|---:|---:|---:|
| `deepseek-flash` | $0.30 | $1.20 | $0.006 | $0.15 | $0.60 | $0.003 |
| `deepseek-v4-pro` | $1.32 | $3.96 | $0.044 | $0.66 | $1.98 | $0.022 |

Notes:
- The catalog uses peak rates as the list-price baseline.
- Off-peak pricing is time-based pricing. It is not automatically a Batch API discount.
- If Meterline uses off-peak rates as the cost for traffic that can be deferred, label this explicitly as a modelling assumption. Do not describe it as an official Batch API rate.
- There is a documentation conflict that must be resolved before treating `deepseek-v4-pro` as an independently priced active model: the official announcement says V4-Pro requests are routed to V4.1 Flash rates until V4.1-Pro launches, while the pricing page continues to display a separate V4-Pro price row.
- Until live API behaviour and the applicable billing rate are confirmed, keep the V4-Pro entry out of verified active recommendations or mark it `verified: false`.
- Do not infer a separate smallest tier merely because two model IDs are listed.

## Groq (hosted open-weight models)

**Official sources:**
- https://console.groq.com/docs/models
- https://console.groq.com/docs

**Checked:** 2026-12-17

Current model prices confirmed from Groq's official model documentation:

| Model ID | Input | Output | Cached input |
|---|---:|---:|---:|
| `openai/gpt-oss-120b` | $0.33 | $0.71 | $0.17 |
| `openai/gpt-oss-20b` | $0.17 | $0.36 | $0.09 |
| `qwen/qwen3.8-27b` | $0.80 | $4.00 | Not listed |

Notes:
- These values replace the older third-party price estimates previously recorded for GPT-OSS 120B.
- The current catalog should not retain `llama-3.3-70b-versatile` or `llama-3.1-8b-instant` as active models. Groq's deprecation information lists these models as deprecated, with an August 16, 2026 shutdown date.
- GPT-OSS 20B and Qwen 3.8 27B are replacement candidates.
- Do not invent batch rates. No batch discount is included unless the exact model's current official documentation confirms one.
- Do not assume Qwen has prompt caching because another Groq model supports it.
- Set `verified: true` only when the exact model and displayed price are confirmed on the current official Groq model page. If a price is missing or the source changes, use `verified: false` and omit unsupported pricing fields.

## Verification policy

1. `verified: true` means the exact model and its price have been confirmed against an official provider source.
2. A third-party price estimate must remain `verified: false`.
3. A model appearing in a provider's model list does not, by itself, verify its price.
4. Do not fill missing cache, cache-write, batch, or off-peak rates with estimates.
5. Keep provider-specific pricing mechanisms distinct. Batch processing, off-peak scheduling, prompt caching, and committed-capacity discounts are not interchangeable.
6. If a provider's pricing page and announcement conflict, document the conflict and avoid treating the disputed rate as verified.
7. The `PRICING_CHECKED` date in `lib/pricing/models.ts` must reflect the date the catalog was actually reviewed, not simply the date this document was edited.
8. Recheck every provider's prices, model IDs, and availability before a production launch.

## Known modelling limitations

- Long-context surcharges are not modelled.
- Some cache storage or cache-write charges are not modelled.
- Provider-specific batch eligibility and minimum request requirements may not be modelled.
- DeepSeek off-peak rates require time-of-day scheduling; they are not inherently equivalent to batch API rates.
- Groq pricing and model availability can change independently of open-weight model releases.
- Committed-capacity discounts are a Meterline assumption, not a universal provider price.
- The calculator's estimates should be presented as estimates, not guaranteed invoices.