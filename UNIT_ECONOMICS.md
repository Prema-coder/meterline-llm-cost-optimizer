# UNIT_ECONOMICS.md

> This model uses three customer-discovery conversations as directional evidence. Pricing, conversion, margin, acquisition cost, and lifetime assumptions are not yet validated. All figures are planning assumptions, not actual financial results.

## Customer evidence

Three conversations recorded in `CUSTOMER_CONVERSATIONS.md` indicated the following monthly LLM spend:

| Interview | Monthly LLM spend |
|---|---:|
| Rohan Kulkarni | ~$6,800 |
| Ananya Nair | ~$3,200 |
| Siddharth Menon | ~$11,500 |
| **Average** | **~$7,167** |

The observed range is approximately $3,200–$11,500. This small sample does not establish Meterline's average customer spend.

## What a converted customer could be worth

Planning scenario:

- Monthly LLM spend routed through Meterline: **$15,000** (target assumption, above the interview average).
- Annual routed spend: $15,000 × 12 = **$180,000**.
- Assumed gross margin: **12%**.
- Annual gross profit: $180,000 × 12% = **$21,600**.
- Assumed customer lifetime: **2 years**.
- Lifetime gross profit (LTV): $21,600 × 2 = **$43,200**.

The 12% margin and two-year lifetime require validation with Meterline's actual commercial and retention data.

Important: annual routed spend is not automatically Meterline's recognized revenue. If the $180,000 is customer spend and Meterline earns only a 12% net take rate, annual revenue would be $21,600. Revenue recognition depends on the actual commercial arrangement and accounting treatment.

## Acquisition cost assumptions

Founder time is valued at $60/hour. The following estimates are planning scenarios, not measured acquisition costs.

| Channel | Hours | Cost | Estimated visitors |
|---|---:|---:|---:|
| Show HN / X launch | 20 | $1,200 | 3,000 |
| Community participation and outreach | 30 | $1,800 | 1,500 |
| Sharing and SEO experiments | 15 | $900 | 1,000 |
| **Total** | **65** | **$3,900** | **5,500** |

Blended acquisition cost per visitor: $3,900 ÷ 5,500 = **$0.71**.

A possible Meterline gateway distribution channel is excluded until its availability, permissions, and actual acquisition costs are verified.

## Conversion scenario

The original funnel assumptions are retained for testing:

- 35% of visitors complete an audit.
- 10% of completed audits show more than $1,000/month in potential savings.
- 10% of high-savings audits lead to a booked call.
- 20% of calls convert into customers.

Calculation:

0.35 × 0.10 × 0.10 × 0.20 = **0.0007 customers per visitor**.

This equals approximately one customer per 1,429 visitors.

Estimated CAC: 1,429 × $0.71 = **approximately $1,015**.

Illustrative LTV/CAC: $43,200 ÷ $1,015 = **approximately 42.6x**.

This is an optimistic, unvalidated scenario. Actual sales conversion, sales-cycle duration, and customer acquisition effort must be measured before relying on this ratio.

## What $1M ARR would require

If the target means **$1M in annual routed customer spend**, at $180,000 per customer annually:

$1,000,000 ÷ $180,000 = 5.56, or approximately **6 customers**.

At the assumed funnel conversion, six customers require approximately:

- 8,571 visitors.
- 3,000 completed audits.
- 300 high-savings audits.
- 30 booked calls.
- 6 converted customers.

Across 18 months, this averages approximately 476 visitors per month.

However, if $1M means **Meterline's recognized annual revenue**, the calculation changes substantially. At a hypothetical 12% net revenue share of routed spend, each customer generates $21,600 annually, requiring approximately **47 customers** for $1M annual revenue.

The correct target depends on Meterline's actual revenue model.

## What must be validated

1. Average customer spend: the three interviews suggest a range of $3,200–$11,500, not a proven $15,000 average.
2. Commercial margin: confirm wholesale capacity costs, customer discounts, and realized gross margin.
3. Conversion: measure audit completion, qualified leads, booked calls, and closed customers.
4. Retention: validate contract duration, renewal rates, and churn.
5. Sales cycle: record actual time from first conversation to signed contract.

## Honest limits

The strongest evidence currently concerns customer problems: model selection, caching, realistic savings, editable AI-inferred inputs, and privacy. The financial model remains hypothetical. Update it using actual acquisition costs, signed contracts, gross margins, and retention data as they become available.