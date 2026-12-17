# UNIT_ECONOMICS.md

> Every number below is an assumption chosen to be defensible and easy to change. Replace them with what your customer conversations say.

## What a converted customer is worth to Meterline
- Typical converted customer routes **$15,000/month** of LLM spend through Meterline: **$180,000/year** of contract revenue.
- Meterline's gross margin on resold capacity: **12%** (it buys committed capacity at a discount and passes about 20% to the customer).
- Gross profit per customer: $180,000 x 12% = **$21,600/year**.
- Expected lifetime: 2 years, so lifetime gross profit (LTV) = **$43,200**.

## Acquisition cost per channel (founder time valued at $60/hour, no paid spend)
| Channel | Hours | Cost | Visitors | Cost per visitor |
|---|---|---|---|---|
| Show HN / X launch | 20 | $1,200 | 3,000 | $0.40 |
| Community answers and DMs | 30 | $1,800 | 1,500 | $1.20 |
| Share loop and SEO pages | 15 | $900 | 1,000 | $0.90 |
| **Blended** | 65 | $3,900 | 5,500 | **$0.71** |

The Meterline-only gateway link costs near zero per visitor and is excluded from the blended figure.

## Conversion needed: report to call to customer
Per visitor: 35% complete an audit, 10% of audits show savings above $1,000/month, 10% of those book a call, 20% of calls become customers.
0.35 x 0.10 x 0.10 x 0.20 = **0.0007 customers per visitor**, or one customer per **1,429 visitors**.
CAC = 1,429 x $0.71 = **about $1,010**. LTV / CAC = 43,200 / 1,010 = **about 43x**.

Break-even: the funnel pays back if end-to-end conversion is above $0.71 / $43,200 = **0.0016% of visitors**, roughly 40 times worse than assumed. The unit economics are not the risk. Lead quality and sales cycle are.

## What must be true for $1M ARR in 18 months
$1,000,000 / $180,000 = **6 customers**.
At 0.0007 customers per visitor that needs 6 / 0.0007 = **8,570 visitors in 18 months, about 475 a month**, or about 1,200 completed audits and roughly 120 high-savings audits.

What would have to be true:
1. **Customers really route about $15k/month.** At $5k/month you need 18 customers and roughly 3x the traffic.
2. **The 20% discount is deliverable at a 12% margin.** If the discount costs Meterline more, LTV falls and CAC tolerance falls with it.
3. **High-savings visitors are buyers.** The 10% call-booking rate is the weakest guess. At 2% instead of 10% the tool needs about 2,400 visitors a month, which is still achievable but requires the gateway channel.
4. **Sales cycles close in about 3 months.** Longer cycles push revenue past month 18.
5. **Churn stays under about 20% a year.** Committed capacity helps, because contracts are annual.

## Honest limits
These are top-down guesses: the sales conversion and margin numbers are the ones to test first with real conversations.
