# MODEL_TIERS.md

How the recommender decides a model is "good enough". Capability tier lives in `lib/pricing/models.ts` (`tier`, `frontier`); floors live in `lib/calculations/assumptions.ts`.

## The rule
- Tier: 1 Lightweight, 2 Balanced, 3 Frontier-class.
- Classification and summarisation get +1 tier of headroom (a lightweight model performs like a balanced one on those tasks).
- Quality floors: **must stay frontier** = a model flagged `frontier` (tier 3). **Good enough** = capability 2 for every task. **Cheapest that works** = capability 1 for chat, classification, summarisation and RAG; 2 for code and agentic.
- A model is only recommended if its list price is not above the current model's.

## Placements and sources
| Model | Tier | Frontier | Basis |
|---|---|---|---|
| Claude Fable 5.2 | 3 | yes | Anthropic describes it "for demanding reasoning and long-horizon agentic work" — https://platform.claude.com/docs/en/about-claude/pricing |
| Claude Opus 5.5 | 3 | yes | "long-running agentic coding and knowledge work" — same page |
| Claude Sonnet 5.5 | 2 | no | "best combination of speed and intelligence" — same page |
| Claude Haiku 5.5 | 1 | no | "high-volume, latency-sensitive tasks such as classification, extraction, and routing" — same page |
| Gemini 4 Carbon | 3 | yes | "most capable reasoning model" for complex engineering and agents — https://ai.google.dev/gemini-api/docs/pricing |
| Gemini 4 Neon | 2 | no | "frontier-level intelligence with fast end-to-end task completion" — same page. Judgement: placed at 2 because it is priced and positioned below Carbon |
| Gemini 4 Hydrogen | 2 | no | "speed and efficiency for everyday coding and agentic workflows" — same page |
| Gemini 3.5 Flash-Lite | 1 | no | "cost-efficient ... high-volume agentic tasks, translation, and simple data processing" — same page |
| Mistral Large 4 | 3 | yes | mistral.ai's own copy recommends Large for most tasks as best overall performance; Medium for coding; Small for low cost — https://mistral.ai/it/pricing/ |
| Mistral Medium 3.5 | 2 | no | same page |
| Mistral Small 4 / Ministral 3 3B | 1 | no | same page / model naming |
| OpenAI GPT-6.3 Astra | 3 | yes | **Judgement.** The pricing page ranks it as the top, most expensive standard model; no capability statement was retrieved. TODO: add an OpenAI model-docs link |
| OpenAI GPT-6.2 Sol, 6.1 Terra | 2 | no | **Judgement** from price class and naming. TODO: add a source |
| OpenAI GPT-6 Luna | 1 | no | **Judgement** from price class. TODO: add a source |
| DeepSeek V4 Pro | 3 | yes | **Judgement.** Provider's higher-priced current model. TODO: add a benchmark link (for example an independent leaderboard) |
| DeepSeek V4.1 Flash | 2 | no | **Judgement.** Provider's cheaper current model. Headlines claim benchmark wins; not used as a basis |
| Groq GPT-OSS 120B | 2 | no | **Judgement.** Open-weight model, never allowed for "must stay frontier" |
| Groq Llama 3.3 70B / Llama 3.1 8B | 1 | no | **Judgement.** Older open-weight models |

## Where judgement was used, and limits
- The `frontier` flag is a product decision, not a measurement. Mistral Large 4 and DeepSeek V4 Pro are flagged frontier because they are each provider's top model; challenge that for your use case.
- Provider positioning text is marketing. It supports a placement, it does not prove it. No benchmark scores are quoted anywhere in this tool because none were retrieved and verified.
- **Before submitting:** replace every "TODO" row with a public benchmark or leaderboard link you have opened, and state the score you relied on.
- Tiers are per model, not per task, except for the easy-task headroom rule. The README tells users to test a cheaper model on their own data before switching.
