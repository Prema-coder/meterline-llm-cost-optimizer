import type { ModelPricing, ProviderId } from "@/types";

/** Date every price below was read from the source URL. */
export const PRICING_CHECKED = "2026-12-16";
export const PRICING_VERSION = PRICING_CHECKED;

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ = "https://groq.com/pricing";

type Base = Pick<ModelPricing, "id" | "provider" | "name" | "class" | "tier" | "frontier" | "sourceUrl">;
type Prices = Partial<
  Pick<
    ModelPricing,
    | "inputPerM"
    | "outputPerM"
    | "cacheReadPerM"
    | "cacheWritePerM"
    | "batchInputPerM"
    | "batchOutputPerM"
    | "batchCacheReadPerM"
    | "verified"
    | "caveat"
  >
>;

function m(base: Base, p: Prices): ModelPricing {
  return {
    inputPerM: null,
    outputPerM: null,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchInputPerM: null,
    batchOutputPerM: null,
    batchCacheReadPerM: null,
    checked: PRICING_CHECKED,
    verified: true,
    ...base,
    ...p,
  };
}

export const MODELS: ModelPricing[] = [
  // ---- OpenAI (short-context rates, <=272K input tokens) ----
  m(
    { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", class: "flagship", tier: 3, frontier: true, sourceUrl: OPENAI },
    { inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10, batchInputPerM: 4, batchOutputPerM: 20, batchCacheReadPerM: 0.2, caveat: "Prompts over 272K tokens bill at long-context rates for the whole request." },
  ),
  m(
    { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", class: "mid", tier: 2, frontier: false, sourceUrl: OPENAI },
    { inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchInputPerM: 1, batchOutputPerM: 5, batchCacheReadPerM: 0.05 },
  ),
  m(
    { id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", class: "mid", tier: 2, frontier: false, sourceUrl: OPENAI },
    { inputPerM: 1, outputPerM: 5, cacheReadPerM: 0.05, cacheWritePerM: 1.25, batchInputPerM: 0.5, batchOutputPerM: 2.5, batchCacheReadPerM: 0.025 },
  ),
  m(
    { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", class: "small", tier: 1, frontier: false, sourceUrl: OPENAI },
    { inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchInputPerM: 0.05, batchOutputPerM: 0.25, batchCacheReadPerM: 0.005 },
  ),

  // ---- Anthropic ----
  m(
    { id: "claude-fable-5-2", provider: "anthropic", name: "Claude Fable 5.2", class: "flagship", tier: 3, frontier: true, sourceUrl: ANTHROPIC },
    { inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10, batchInputPerM: 4, batchOutputPerM: 20, batchCacheReadPerM: 0.1 },
  ),
  m(
    { id: "claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", class: "flagship", tier: 3, frontier: true, sourceUrl: ANTHROPIC },
    { inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5, batchInputPerM: 2, batchOutputPerM: 10, batchCacheReadPerM: 0.1 },
  ),
  m(
    { id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", class: "mid", tier: 2, frontier: false, sourceUrl: ANTHROPIC },
    { inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchInputPerM: 1, batchOutputPerM: 5, batchCacheReadPerM: 0.05 },
  ),
  m(
    { id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", class: "small", tier: 1, frontier: false, sourceUrl: ANTHROPIC },
    { inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchInputPerM: 0.05, batchOutputPerM: 0.25, batchCacheReadPerM: 0.005, caveat: "Prompts over 100K tokens bill at 5x these rates." },
  ),

  // ---- Google Gemini (paid tier, standard) ----
  m(
    { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", class: "flagship", tier: 3, frontier: true, sourceUrl: GOOGLE },
    { inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, batchInputPerM: 2, batchOutputPerM: 10, batchCacheReadPerM: 0.1, caveat: "Cache writes cost 1.25x input from 12 Jan 2027." },
  ),
  m(
    { id: "gemini-4-neon", provider: "google", name: "Gemini 4 Neon", class: "mid", tier: 2, frontier: false, sourceUrl: GOOGLE },
    { inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.15, batchInputPerM: 1.5, batchOutputPerM: 7.5, batchCacheReadPerM: 0.075, caveat: "Cache writes cost 1.25x input from 12 Jan 2027." },
  ),
  m(
    { id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", class: "mid", tier: 2, frontier: false, sourceUrl: GOOGLE },
    { inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, batchInputPerM: 0.75, batchOutputPerM: 3.75, batchCacheReadPerM: 0.0375, caveat: "Cache writes cost 1.25x input from 12 Jan 2027." },
  ),
  m(
    { id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", class: "small", tier: 1, frontier: false, sourceUrl: GOOGLE },
    { inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, batchInputPerM: 0.15, batchOutputPerM: 1.25, batchCacheReadPerM: 0.015, caveat: "Context cache storage is billed at $1.00 per 1M tokens per hour." },
  ),

  // ---- Mistral (batch rate not confirmed on the official page, so no batch lever) ----
  m(
    { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", class: "flagship", tier: 3, frontier: true, sourceUrl: MISTRAL },
    { inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, caveat: "Launch promotions have been reported; confirm the live rate." },
  ),
  m(
    { id: "mistral-medium-3.5", provider: "mistral", name: "Mistral Medium 3.5", class: "mid", tier: 2, frontier: false, sourceUrl: "https://docs.mistral.ai/models/pricing" },
    { inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.15, caveat: "Costs more per token than Mistral Large 4." },
  ),
  m(
    { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", class: "small", tier: 1, frontier: false, sourceUrl: MISTRAL },
    { inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.015, caveat: "Mistral's marketing page lists a lower rate than its docs; the docs rate is used." },
  ),
  m(
    { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 3B", class: "small", tier: 1, frontier: false, sourceUrl: MISTRAL },
    { inputPerM: 0.1, outputPerM: 0.1 },
  ),

  // ---- DeepSeek: list = peak-hours rate, "batch" lever = off-peak rate (04:00 UTC change since 10 Sep 2026) ----
  m(
    { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", class: "flagship", tier: 3, frontier: true, sourceUrl: DEEPSEEK },
    { inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, batchInputPerM: 0.66, batchOutputPerM: 1.98, batchCacheReadPerM: 0.022, caveat: "List = peak-hours rate; deferrable traffic is priced at the off-peak rate." },
  ),
  m(
    { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", class: "mid", tier: 2, frontier: false, sourceUrl: DEEPSEEK },
    { inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, batchInputPerM: 0.15, batchOutputPerM: 0.6, batchCacheReadPerM: 0.003, caveat: "List = peak-hours rate; deferrable traffic is priced at the off-peak rate." },
  ),

  // ---- Groq (hosted open-weight). Groq's own pricing page no longer lists rates, so these are secondary-sourced. ----
  m(
    { id: "openai/gpt-oss-120b", provider: "groq", name: "GPT-OSS 120B (Groq)", class: "flagship", tier: 2, frontier: false, sourceUrl: GROQ },
    { inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.075, batchInputPerM: 0.075, batchOutputPerM: 0.3, verified: false, caveat: "Price from a third-party summary of Groq's docs. Verify before committing." },
  ),
  m(
    { id: "llama-3.3-70b-versatile", provider: "groq", name: "Llama 3.3 70B (Groq)", class: "mid", tier: 1, frontier: false, sourceUrl: GROQ },
    { inputPerM: 0.59, outputPerM: 0.79, batchInputPerM: 0.295, batchOutputPerM: 0.395, verified: false, caveat: "Price from a third-party summary of Groq's docs. Verify before committing." },
  ),
  m(
    { id: "llama-3.1-8b-instant", provider: "groq", name: "Llama 3.1 8B Instant (Groq)", class: "small", tier: 1, frontier: false, sourceUrl: GROQ },
    { inputPerM: 0.05, outputPerM: 0.08, batchInputPerM: 0.025, batchOutputPerM: 0.04, verified: false, caveat: "Price from a third-party summary of Groq's docs. Verify before committing." },
  ),
];

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

export function getModel(id: string, provider?: ProviderId, catalog: ModelPricing[] = MODELS): ModelPricing | undefined {
  return catalog.find((x) => x.id === id && (provider === undefined || x.provider === provider));
}

export function modelsFor(provider: ProviderId): ModelPricing[] {
  return MODELS.filter((x) => x.provider === provider);
}

export function tierLabel(model: Pick<ModelPricing, "tier">): string {
  return model.tier === 3 ? "Frontier" : model.tier === 2 ? "Balanced" : "Lightweight";
}
