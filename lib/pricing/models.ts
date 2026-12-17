
import type { ModelPricing, ProviderId } from "@/types";

/**
 * Date prices and model availability were reviewed.
 * Keep synchronized with PRICING_SOURCES.md.
 */
export const PRICING_CHECKED = "2026-12-17";
export const PRICING_VERSION = PRICING_CHECKED;

// Official provider pricing sources
const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const MISTRAL_MODELS = "https://docs.mistral.ai/models/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ = "https://console.groq.com/docs/models";

type Base = Pick<
  ModelPricing,
  "id" | "provider" | "name" | "class" | "tier" | "frontier" | "sourceUrl"
>;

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

/**
 * Creates a model entry.
 * Missing pricing mechanisms remain null.
 */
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
  // ============================================================
  // OPENAI
  // Standard short-context API rates (<=272K input tokens)
  // ============================================================

  m(
    {
      id: "gpt-6.3-astra",
      provider: "openai",
      name: "GPT-6.3 Astra",
      class: "flagship",
      tier: 3,
      frontier: true,
      sourceUrl: OPENAI,
    },
    {
      inputPerM: 8,
      outputPerM: 40,
      cacheReadPerM: 0.4,
      cacheWritePerM: 10,
      batchInputPerM: 4,
      batchOutputPerM: 20,
      batchCacheReadPerM: 0.2,
      caveat:
        "Prompts exceeding 272K input tokens use long-context pricing, which is not modelled.",
    }
  ),

  m(
    {
      id: "gpt-6.2-sol",
      provider: "openai",
      name: "GPT-6.2 Sol",
      class: "mid",
      tier: 2,
      frontier: false,
      sourceUrl: OPENAI,
    },
    {
      inputPerM: 2,
      outputPerM: 10,
      cacheReadPerM: 0.1,
      cacheWritePerM: 2.5,
      batchInputPerM: 1,
      batchOutputPerM: 5,
      batchCacheReadPerM: 0.05,
    }
  ),

  m(
    {
      id: "gpt-6.1-terra",
      provider: "openai",
      name: "GPT-6.1 Terra",
      class: "mid",
      tier: 2,
      frontier: false,
      sourceUrl: OPENAI,
    },
    {
      inputPerM: 1,
      outputPerM: 5,
      cacheReadPerM: 0.05,
      cacheWritePerM: 1.25,
      batchInputPerM: 0.5,
      batchOutputPerM: 2.5,
      batchCacheReadPerM: 0.025,
    }
  ),

  m(
    {
      id: "gpt-6-luna",
      provider: "openai",
      name: "GPT-6 Luna",
      class: "small",
      tier: 1,
      frontier: false,
      sourceUrl: OPENAI,
    },
    {
      inputPerM: 0.1,
      outputPerM: 0.5,
      cacheReadPerM: 0.01,
      cacheWritePerM: 0.125,
      batchInputPerM: 0.05,
      batchOutputPerM: 0.25,
      batchCacheReadPerM: 0.005,
    }
  ),

  // ============================================================
  // ANTHROPIC
  // ============================================================

  m(
    {
      id: "claude-fable-5-2",
      provider: "anthropic",
      name: "Claude Fable 5.2",
      class: "flagship",
      tier: 3,
      frontier: true,
      sourceUrl: ANTHROPIC,
    },
    {
      inputPerM: 8,
      outputPerM: 40,
      cacheReadPerM: 0.2,
      cacheWritePerM: 10,
      batchInputPerM: 4,
      batchOutputPerM: 20,
      batchCacheReadPerM: 0.1,
    }
  ),

  m(
    {
      id: "claude-opus-5-5",
      provider: "anthropic",
      name: "Claude Opus 5.5",
      class: "flagship",
      tier: 3,
      frontier: true,
      sourceUrl: ANTHROPIC,
    },
    {
      inputPerM: 4,
      outputPerM: 20,
      cacheReadPerM: 0.2,
      cacheWritePerM: 5,
      batchInputPerM: 2,
      batchOutputPerM: 10,
      batchCacheReadPerM: 0.1,
    }
  ),

  m(
    {
      id: "claude-sonnet-5-5",
      provider: "anthropic",
      name: "Claude Sonnet 5.5",
      class: "mid",
      tier: 2,
      frontier: false,
      sourceUrl: ANTHROPIC,
    },
    {
      inputPerM: 2,
      outputPerM: 10,
      cacheReadPerM: 0.1,
      cacheWritePerM: 2.5,
      batchInputPerM: 1,
      batchOutputPerM: 5,
      batchCacheReadPerM: 0.05,
    }
  ),

  m(
    {
      id: "claude-haiku-5-5",
      provider: "anthropic",
      name: "Claude Haiku 5.5",
      class: "small",
      tier: 1,
      frontier: false,
      sourceUrl: ANTHROPIC,
    },
    {
      inputPerM: 0.1,
      outputPerM: 0.5,
      cacheReadPerM: 0.01,
      cacheWritePerM: 0.125,
      batchInputPerM: 0.05,
      batchOutputPerM: 0.25,
      batchCacheReadPerM: 0.005,
      caveat:
        "Base pricing applies up to 100K input tokens. Higher-context pricing differs.",
    }
  ),

  // ============================================================
  // GOOGLE GEMINI
  // Paid API standard pricing
  // ============================================================

  m(
    {
      id: "gemini-4-carbon",
      provider: "google",
      name: "Gemini 4 Carbon",
      class: "flagship",
      tier: 3,
      frontier: true,
      sourceUrl: GOOGLE,
    },
    {
      inputPerM: 4,
      outputPerM: 20,
      cacheReadPerM: 0.2,
      batchInputPerM: 2,
      batchOutputPerM: 10,
      batchCacheReadPerM: 0.1,
      caveat:
        "Gemini 4 cache writes cost 1.25x input pricing beginning 12 Jan 2027. This future charge is not modelled.",
    }
  ),

  m(
    {
      id: "gemini-4-neon",
      provider: "google",
      name: "Gemini 4 Neon",
      class: "mid",
      tier: 2,
      frontier: false,
      sourceUrl: GOOGLE,
    },
    {
      inputPerM: 3,
      outputPerM: 15,
      cacheReadPerM: 0.15,
      batchInputPerM: 1.5,
      batchOutputPerM: 7.5,
      batchCacheReadPerM: 0.075,
      caveat:
        "Gemini 4 cache writes cost 1.25x input pricing beginning 12 Jan 2027. This future charge is not modelled.",
    }
  ),

  m(
    {
      id: "gemini-4-hydrogen",
      provider: "google",
      name: "Gemini 4 Hydrogen",
      class: "mid",
      tier: 2,
      frontier: false,
      sourceUrl: GOOGLE,
    },
    {
      inputPerM: 1.5,
      outputPerM: 7.5,
      cacheReadPerM: 0.075,
      batchInputPerM: 0.75,
      batchOutputPerM: 3.75,
      batchCacheReadPerM: 0.0375,
      caveat:
        "Gemini 4 cache writes cost 1.25x input pricing beginning 12 Jan 2027. This future charge is not modelled.",
    }
  ),

  m(
    {
      id: "gemini-3.5-flash-lite",
      provider: "google",
      name: "Gemini 3.5 Flash-Lite",
      class: "small",
      tier: 1,
      frontier: false,
      sourceUrl: GOOGLE,
    },
    {
      inputPerM: 0.3,
      outputPerM: 2.5,
      cacheReadPerM: 0.03,
      batchInputPerM: 0.15,
      batchOutputPerM: 1.25,
      batchCacheReadPerM: 0.015,
      caveat:
        "Cached content storage costs $1.00 per 1M tokens per hour and is not modelled.",
    }
  ),

  // ============================================================
  // MISTRAL
  // No batch pricing modelled
  // ============================================================

  m(
    {
      id: "mistral-large-4",
      provider: "mistral",
      name: "Mistral Large 4",
      class: "flagship",
      tier: 3,
      frontier: true,
      sourceUrl: MISTRAL,
    },
    {
      inputPerM: 0.7,
      outputPerM: 2.1,
      cacheReadPerM: 0.07,
    }
  ),

  m(
    {
      id: "mistral-medium-3.5",
      provider: "mistral",
      name: "Mistral Medium 3.5",
      class: "mid",
      tier: 2,
      frontier: false,
      sourceUrl: MISTRAL_MODELS,
    },
    {
      inputPerM: 1.5,
      outputPerM: 7.5,
      cacheReadPerM: 0.15,
      verified: false,
      caveat:
        "Exact model-specific pricing requires reconfirmation against current official Mistral documentation.",
    }
  ),

  m(
    {
      id: "mistral-small-4",
      provider: "mistral",
      name: "Mistral Small 4",
      class: "small",
      tier: 1,
      frontier: false,
      sourceUrl: MISTRAL,
    },
    {
      inputPerM: 0.15,
      outputPerM: 0.6,
      cacheReadPerM: 0.015,
      caveat:
        "Uses the official documentation price rather than the lower marketing-page figure.",
    }
  ),

  m(
    {
      id: "ministral-3-3b",
      provider: "mistral",
      name: "Ministral 3 3B",
      class: "small",
      tier: 1,
      frontier: false,
      sourceUrl: MISTRAL,
    },
    {
      inputPerM: 0.1,
      outputPerM: 0.1,
    }
  ),

  // ============================================================
  // DEEPSEEK
  // Peak pricing is the list-price baseline.
  // Off-peak is NOT represented as Batch pricing.
  // ============================================================

  m(
    {
      id: "deepseek-v4-pro",
      provider: "deepseek",
      name: "DeepSeek V4 Pro",
      class: "flagship",
      tier: 3,
      frontier: true,
      sourceUrl: DEEPSEEK,
    },
    {
      inputPerM: 1.32,
      outputPerM: 3.96,
      cacheReadPerM: 0.044,
      verified: false,
      caveat:
        "Pricing conflict: the official announcement says V4-Pro requests are routed to V4.1 Flash rates until V4.1-Pro launches. Do not treat the separate V4-Pro pricing row as a confirmed active billing rate.",
    }
  ),

  m(
    {
      id: "deepseek-flash",
      provider: "deepseek",
      name: "DeepSeek V4.1 Flash",
      class: "mid",
      tier: 2,
      frontier: false,
      sourceUrl: DEEPSEEK,
    },
    {
      inputPerM: 0.3,
      outputPerM: 1.2,
      cacheReadPerM: 0.006,
      caveat:
        "Peak rates are used as list prices. Off-peak rates are time-based and are not modelled as Batch API discounts.",
    }
  ),

  // ============================================================
  // GROQ
  // Hosted open-weight models.
  // Official model documentation pricing.
  // No unsupported Batch pricing.
  // ============================================================

  m(
    {
      id: "openai/gpt-oss-120b",
      provider: "groq",
      name: "GPT-OSS 120B (Groq)",
      class: "flagship",
      tier: 2,
      frontier: false,
      sourceUrl: GROQ,
    },
    {
      inputPerM: 0.33,
      outputPerM: 0.71,
      cacheReadPerM: 0.17,
    }
  ),

  m(
    {
      id: "openai/gpt-oss-20b",
      provider: "groq",
      name: "GPT-OSS 20B (Groq)",
      class: "small",
      tier: 1,
      frontier: false,
      sourceUrl: GROQ,
    },
    {
      inputPerM: 0.17,
      outputPerM: 0.36,
      cacheReadPerM: 0.09,
    }
  ),

  m(
    {
      id: "qwen/qwen3.8-27b",
      provider: "groq",
      name: "Qwen 3.8 27B (Groq)",
      class: "mid",
      tier: 2,
      frontier: false,
      sourceUrl: GROQ,
    },
    {
      inputPerM: 0.8,
      outputPerM: 4,
    }
  ),
];

// ============================================================
// PROVIDER LABELS
// ============================================================

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

// ============================================================
// MODEL HELPERS
// ============================================================

export function getModel(
  id: string,
  provider?: ProviderId,
  catalog: ModelPricing[] = MODELS
): ModelPricing | undefined {
  return catalog.find(
    (x) => x.id === id && (provider === undefined || x.provider === provider)
  );
}

export function modelsFor(provider: ProviderId): ModelPricing[] {
  return MODELS.filter((x) => x.provider === provider);
}

export function tierLabel(model: Pick<ModelPricing, "tier">): string {
  return model.tier === 3
    ? "Frontier"
    : model.tier === 2
      ? "Balanced"
      : "Lightweight";
}
