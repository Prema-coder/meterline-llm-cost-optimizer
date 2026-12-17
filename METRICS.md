# METRICS.md

## North Star: Qualified savings reports per week

A **qualified savings report** is a completed audit that:

- Identifies at least $1,000/month in potential savings.
- Has a saved email address.
- Contains a report the user can review and share.

This metric measures whether Billtrim is attracting people with a meaningful LLM cost problem and helping them identify a potential opportunity.

The savings shown are estimates, not guaranteed realized savings. They should be validated against the user's actual workload and production quality requirements.

A per-user activity metric such as daily active users is less useful because customers may only need this tool a few times a year.

## Three input metrics

1. **Audit completion rate**

   Formula: completed audits / optimizer sessions opened.

   This measures whether users can successfully complete the audit. Plain-English AI intake is intended to reduce manual input friction.

2. **Lead save rate on high-savings results**

   Formula: saved leads / completed audits showing at least $1,000/month in potential savings.

   This measures whether users trust the results enough to identify themselves.

3. **Report share rate**

   Formula: reports shared / completed audits.

   This measures whether users find the results useful enough to share with colleagues or decision-makers.

## Events to instrument

The following events are the initial analytics specification:

| Event | When it should fire | Useful properties |
|---|---|---|
| `optimizer_opened` | When a user opens the optimizer | Anonymous session identifier |
| `audit_completed` | When a successful audit reaches the results page | Savings band, AI intake used |
| `report_shared` | When a public report link is successfully created | Anonymous report identifier |
| `lead_saved` | When a lead is successfully saved | Anonymous report identifier |
| `intake_fallback` | When AI intake cannot complete successfully | Failure reason: timeout, invalid JSON, budget, or rate limit |

### Privacy requirements

- Do not store raw prompts or workload descriptions in analytics events.
- Do not include email addresses, company names, API keys, or other personal information in event properties.
- Use anonymous identifiers where possible.
- Keep public report data separate from private lead information.
- Only count an event after the corresponding operation succeeds.

These events are the intended instrumentation specification. Their actual implementation and firing behavior must be verified in the application before claiming they are fully instrumented.

## Measurement and reporting

Use Supabase data from the `reports` and `leads` tables to calculate the North Star metric.

A weekly report should include:

- Number of completed audits.
- Number of reports showing at least $1,000/month in potential savings.
- Number of saved leads associated with qualifying reports.
- Number of public reports shared.
- Number of AI intake attempts and fallback failures.

Avoid counting the same report more than once. Use a stable report identifier when connecting reports and leads.

## Numbers that would change direction

- **Audit completion below 20% after 300 sessions:** Investigate form friction. Reduce unnecessary fields and improve the plain-English intake experience.
- **Lead save rate below 8% on high-savings results:** Investigate trust. Improve pricing-source links, explain assumptions, and provide a worked example.
- **Fewer than 1 in 20 qualified reports leads to a booked call:** The tool may be generating interest without attracting purchase-ready customers. Revisit the conversion path and test the Meterline gateway-embedded channel.
- **AI intake failure above 15% of attempts:** Investigate extraction reliability, validation errors, rate limits, and API availability.
- **Fewer than 10 qualified reports per week by week 6:** Pause additional feature development and conduct 10 more customer conversations to reassess the target customer and problem.

## Review cadence

Review the metrics weekly.

Do not change product direction based on a small sample. Record the measurement period, sample size, and calculation method alongside each reported metric.

Treat the thresholds above as initial decision rules, not proven benchmarks. Revise them as real usage data becomes available.