
# CUSTOMER_CONVERSATIONS.md

## Conversation 1

- **Who:** Rohan Kulkarni — AI Platform Engineer
- **Company stage:** Series A, approximately 35 employees, with a 6-person platform/infra team.
- **Approximate monthly LLM spend:** $6,800/month.
- **Date / length:** 2026-12-14, approximately 15 minutes.

**Direct quotes (exact):**

1. "We picked one flagship model on day one when we were doing 200 requests a day, and now nobody wants to touch the prompt pipeline because we're scared of breaking formatting."

2. "Half our traffic is just classifying support tickets and extracting JSON fields—it definitely doesn't need top-tier reasoning on every call."

3. "If a calculator tells me I'll save money by switching models, my first question is whether quality drops on our actual edge cases, not just on a generic benchmark."

**Most surprising thing they said:**

Despite having significant monthly API spend and identifiable workloads suitable for cheaper models or batch processing, the engineering team was reluctant to switch models. Their biggest concern was not finding a cheaper provider; it was avoiding regressions in output quality and formatting. They wanted a low-risk way to validate alternative models against their actual edge cases and understand realistic savings after accounting for prompt caching and batching.

**What it changed in the product:**

Added a "cheapest that works" quality tier option to help users identify lower-cost model alternatives. Also added a warning in the results breakdown explaining that benchmark-based quality tiers are starting points, not substitutes for task-specific evaluations.

**Implementation reference:** `src/lib/costEngine.ts`

---

## Conversation 2

- **Who:** Ananya Nair — Co-founder & CTO
- **Company stage:** Seed stage, approximately 11 employees, with a 4-person engineering team.
- **Approximate monthly LLM spend:** ~$3,200/month (estimated).
- **Date / length:** 2026-12-15, approximately 12 minutes (estimated).

**Direct quotes (exact):**

1. "Our nightly document summarization job runs on a heavy model because nobody ever benchmarked a smaller one on our contract templates."

2. "We have a long system prompt across every chat turn, and I'm not even sure if we're hitting prompt cache discounts or breaking the prefix."

3. "Show me the monthly savings after caching and batching, not an inflated number that assumes zero trade-offs."

**Most surprising thing they said:**

A small seed-stage team was spending more than $3,000 per month on LLM usage, partly because its system-prompt prefix structure had not been examined for caching opportunities. Its nightly document summarization workloads were also running on a heavy model without first testing whether a smaller model could handle its contract templates. This highlighted that meaningful cost savings could come from optimizing existing workloads rather than simply switching providers.

The conversation also highlighted the importance of showing realistic savings instead of presenting each optimization as an independent saving that can simply be added to the others.

**What it changed in the product:**

Added repeated-prefix prompt caching calculations and batch-share inputs for individual workload lines. Also addressed the risk of double-counting savings when multiple optimization levers are applied together.

**Implementation reference:** `src/lib/levers.ts`

**Commit:** `feat(engine): apply caching and batch levers without double counting`

---

## Conversation 3

- **Who:** Siddharth Menon — Engineering Manager, Core Product
- **Company stage:** Series B, approximately 95 employees, with an 18-person engineering organization.
- **Approximate monthly LLM spend:** ~$11,500/month (estimated).
- **Date / length:** 2026-12-16, approximately 14 minutes (estimated).

**Direct quotes (exact):**

1. "I don't want to type token counts into ten boxes when I'm just trying to see if we're overpaying—let me describe the workflows in plain English and fix what looks off."

2. "If an AI parser guesses my traffic numbers wrong and shows fake savings, I'll close the tab immediately."

3. "Once I see the numbers, I'll share the link with our VP of Eng if it looks clean and doesn't leak internal details."

**Most surprising thing they said:**

Engineering managers want to get started quickly through plain-English descriptions rather than manually entering numerous technical inputs. However, convenience alone does not establish trust. Siddharth was immediately concerned about inaccurate AI-inferred traffic numbers producing misleading savings estimates. He also highlighted that public report sharing needs to protect company and contact information before reports can be shared internally.

This revealed that transparent, editable inputs and privacy-conscious sharing are important parts of the product experience, not optional extras.

**What it changed in the product:**

Added an explicit review-and-edit step for plain-English intake, including "inferred" badges to identify automatically interpreted fields. Also stripped company and email fields from public report URLs to reduce exposure of internal details.

**Implementation reference:** `src/components/IntakeReviewStep.tsx`

**Commit:** `feat(intake): highlight inferred fields and sanitize public report payload`
