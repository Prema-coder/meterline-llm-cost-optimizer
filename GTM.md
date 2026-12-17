# GTM.md

> Go-to-market plan for Meterline's LLM Cost Optimizer. Channel choices and conversion targets are hypotheses to validate, not achieved results. Recheck community rules immediately before posting.

## Target user

A **Head of Engineering, CTO, or founding/staff engineer at a Seed to Series B startup (approximately 10–100 employees)** whose product uses LLM APIs in production and whose monthly spend is significant enough to attract engineering or finance attention.

Typical problems:
- The team selected a powerful model early and has not reassessed whether every task needs it.
- Support classification, extraction, and summarization workloads may be using unnecessarily expensive models.
- Engineers are concerned that changing models will reduce output quality or break structured responses.
- Teams do not have a clear view of prompt caching, batch processing, or routing savings.

The initial customer interviews suggest that cost reduction alone is insufficient: buyers also want realistic savings estimates, editable assumptions, and confidence that quality will not deteriorate.

## The moment they search

Potential search triggers:
- An unexpected increase in the monthly LLM invoice.
- A finance review asking why AI spending has increased.
- A model migration or API-provider comparison.
- Questions about prompt caching, batch discounts, and cheaper models.
- A need to justify AI infrastructure costs to leadership.

Example searches:
- "How to reduce OpenAI API costs"
- "Claude vs GPT cost per request"
- "Is prompt caching worth it?"
- "LLM model routing cost optimization"
- "Batch API savings calculator"

The product should answer these questions with transparent calculations and dated official pricing sources.

## Where to reach potential users

### 1. Hacker News

- Platform: https://news.ycombinator.com/
- Potential format: Show HN.
- Audience: Technical founders, engineers, and developers.
- Approach: Demonstrate a working calculator, explain the engineering decisions, and invite technical feedback.
- Requirement: The product must be usable, not merely a landing page or waitlist. Make it easy to try without requiring registration or email.
- Do not ask friends to upvote or manufacture engagement.

### 2. Reddit

Potential communities to monitor:

- r/LLMDevs — https://www.reddit.com/r/LLMDevs/
- r/OpenAI — https://www.reddit.com/r/OpenAI/
- r/ClaudeAI — https://www.reddit.com/r/ClaudeAI/
- r/LocalLLaMA — https://www.reddit.com/r/LocalLLaMA/

Approach:
- Read the current subreddit rules before participating.
- Answer relevant questions with useful calculations and technical explanations.
- Disclose affiliation with Meterline when relevant.
- Do not post promotional links where commercial promotion is prohibited.
- Treat r/LLMDevs as a contribution and feedback channel, not a commercial acquisition channel.
- Use r/LocalLLaMA only when discussing genuinely relevant local-model workloads.

### 3. AI engineering communities

**Latent Space**
- Website: https://www.latent.space/
- Community: https://discord.com/servers/latent-space-nee-devinvest-822583790773862470
- Audience: AI engineers, technical founders, and builders.
- Approach: Participate in discussions about production AI engineering, evaluations, and infrastructure. Share the calculator only where permitted and genuinely relevant.

**LLMOps.Space**
- Website: https://llmops.space/
- Audience: LLM practitioners working on production deployments.
- Approach: Contribute technical knowledge and learn from practitioners. Follow its code of conduct and do not assume promotional or sponsorship permission.

**Indie Hackers**
- Website: https://www.indiehackers.com/
- Audience: Founders and independent software builders.
- Approach: Share lessons from building the calculator, discuss real product challenges, and request feedback without spamming links.

### 4. X (formerly Twitter)

- Follow engineers and technical founders discussing LLM infrastructure, evaluations, model pricing, and API costs.
- Publish useful comparisons and explain the assumptions behind cost calculations.
- Share product updates with screenshots of real, anonymized results.
- Do not present hypothetical savings as customer results.

### 5. Newsletters

**TLDR AI**
- Website: https://tldr.tech/ai
- Potential channel: Paid newsletter sponsorship.
- Approach: Consider only after measuring organic conversion and confirming an affordable sponsorship budget.

**Ben's Bites**
- Treat as a potential research and audience-discovery channel.
- Do not assume editorial submission or free promotional placement is available. Verify its current contact and submission process first.

## First 100 users: 30-day acquisition experiment

These are planning targets, not guaranteed results.

### Week 1: Prepare and launch

- Confirm the public application works without mandatory registration.
- Test the complete audit flow and public report privacy.
- Prepare one clearly labeled sample workload with transparent assumptions.
- Publish a technical launch post on X.
- Consider Show HN only when the application is fully usable.
- Respond to feedback and document issues.

**Target:** 10–15 completed audits.

### Weeks 1–2: Community participation

- Identify relevant discussions about API costs, caching, and model selection.
- Provide useful answers without making every response promotional.
- Participate in Latent Space and LLMOps.Space where appropriate.
- Request feedback from engineers who have relevant production workloads.

**Target:** 15–20 additional completed audits.

### Weeks 2–3: Direct customer discovery

- Identify engineers who publicly discuss LLM cost challenges.
- Send a small number of individually written, relevant messages.
- Offer to help calculate their workload costs.
- Ask permission before recording or publishing interview feedback.
- Record genuine findings in CUSTOMER_CONVERSATIONS.md.

**Target:** 5–10 additional completed audits and 3–5 meaningful conversations.

### Weeks 3–4: Improve and distribute

- Review where users abandon the audit flow.
- Improve confusing fields and inferred-value explanations.
- Share anonymized, permissioned example reports.
- Encourage voluntary sharing of completed reports.
- Test whether the report page generates additional audit visits.

**Target:** 15–20 additional completed audits.

### 30-day overall target

Aim for approximately 45–65 completed audits during the first experiment. Treat 100 completed audits as a stretch target rather than a forecast.

## A potential Meterline distribution advantage

If Meterline's gateway provides access to customer usage data and the necessary permissions are in place, the calculator could eventually support pre-filled workload estimates.

Potential distribution points:
- Gateway onboarding.
- Monthly usage reports.
- Cost-review communications.

Requirements:
- Explicit authorization for using customer usage data.
- Secure data handling and appropriate access controls.
- Editable pre-filled values.
- No exposure of prompts, customer identities, or confidential information in public reports.

This is a proposed integration opportunity, not an existing capability or confirmed partnership. Validate technical feasibility and business approval before including it in launch commitments.

## Initial measurement plan

Track these metrics during the first 30 days:

| Metric | Initial hypothesis |
|---|---:|
| Visitors | 300 |
| Audit starts | 35% of visitors |
| Completed audits | 45–65 |
| Results-page views | Track actual completion rate |
| Email submissions | Track actual conversion rate |
| Reports shared | Track actual share rate |
| Customer conversations | 3–5 |

These numbers are experimental targets, not industry benchmarks.

### How to interpret results

- Low audit starts: Revisit the landing-page message and target audience.
- Low completion: Identify confusing or excessive form fields.
- Low results-page engagement: Improve the clarity of cost breakdowns and assumptions.
- Low email conversion: Review the value of the follow-up offer rather than adding pressure.
- High savings estimates with low trust: Improve model-quality explanations and make assumptions easier to edit.

## Guiding principle

Prioritize useful technical contributions and honest customer discovery over promotional volume.

Meterline should earn trust by showing where its numbers come from, making assumptions transparent, and never promising savings or quality improvements that have not been validated.