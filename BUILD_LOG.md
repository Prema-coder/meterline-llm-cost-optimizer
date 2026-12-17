
# BUILD_LOG.md

## Day 1 — 2026-12-14
**Hours worked:** Approximately 3 hours (estimated)

**Shipped today:**
- Conducted a 15-minute customer discovery conversation with Rohan Kulkarni, an AI Platform Engineer at a Series A company.
- Identified concerns around model switching, output quality, and realistic cost savings.
- Added a "cheapest that works" quality tier option and a benchmark-quality disclaimer in the results breakdown, as reported in `src/lib/costEngine.ts`.

**Learned:**
- Lower model prices alone are not enough to convince engineering teams to switch.
- Customers need confidence that alternative models will preserve output quality on their actual workloads.

**Stuck on:**
- Generic benchmark scores cannot establish whether a cheaper model will work reliably for a specific customer's edge cases.

**Tomorrow:**
- Investigate prompt caching and batch-processing opportunities and conduct the next customer conversation.

---

## Day 2 — 2026-12-15
**Hours worked:** Approximately 4 hours (estimated)

**Shipped today:**
- Conducted a 12-minute customer discovery conversation with Ananya Nair, Co-founder and CTO of a seed-stage company.
- Identified opportunities around repeated system-prompt prefixes and asynchronous document summarization workloads.
- Added repeated-prefix caching calculations and batch-share inputs per workload line, with safeguards against double-counting optimization savings, as reported in `src/lib/levers.ts`.
- Associated commit: `feat(engine): apply caching and batch levers without double counting`.

**Learned:**
- Prompt caching and batch processing can contribute to meaningful savings without changing the model provider.
- Savings from multiple optimization levers must be calculated carefully to avoid overstating results.

**Stuck on:**
- Estimating realistic combined savings without applying overlapping discounts more than once.

**Tomorrow:**
- Investigate plain-English workload intake, input verification, and privacy-conscious report sharing.

---

## Day 3 — 2026-12-16
**Hours worked:** Approximately 4 hours (estimated)

**Shipped today:**
- Conducted a 14-minute customer discovery conversation with Siddharth Menon, an Engineering Manager at a Series B company.
- Identified the need for plain-English workload intake with editable AI-inferred values.
- Added a review-and-edit step with "inferred" badges and sanitized public report payloads to remove company and email fields, as reported in `src/components/IntakeReviewStep.tsx`.
- Associated commit: `feat(intake): highlight inferred fields and sanitize public report payload`.

**Learned:**
- Users want a fast way to describe workloads without manually entering numerous token counts.
- Automatically inferred values must remain visible and editable.
- Public report sharing needs to protect internal company and contact details.

**Stuck on:**
- Balancing convenient AI-assisted intake with user trust in the accuracy of inferred traffic and cost estimates.

**Tomorrow:**
- No additional workday is claimed in this log. The remaining assignment tasks still need to be completed.

---

## Day 4 — 2026-12-17
**Hours worked:** 0

**Shipped today:**
- No development work recorded for this day in the stated three-day development window.

**Learned:**
- The initial three-day development period does not provide evidence for a six-day build history.

**Stuck on:**
- The original assignment requests six dated build entries, while the documented development period covers only three working days.

**Tomorrow:**
- No historical work is claimed. Continue development when actual work resumes.

---

## Day 5 — 2026-12-18
**Hours worked:** 0

**Shipped today:**
- No development work recorded.

**Learned:**
- Build-log entries must reflect actual work rather than reconstructed or invented activity.

**Stuck on:**
- The remaining assignment requirements still need to be completed and documented through actual development.

**Tomorrow:**
- Resume the assignment when development work is performed.

---

## Day 6 — 2026-12-19
**Hours worked:** 0

**Shipped today:**
- No development work recorded.

**Learned:**
- Accurate documentation is more important than presenting an unsupported development timeline.

**Stuck on:**
- The six-day build requirement remains unmet by the documented three-day development period.

**Tomorrow:**
- Continue with the remaining assignment requirements during the next actual working session.

---

## Technical assumptions

The following assumptions were identified in the original project instructions and should be treated as implementation assumptions rather than independently verified provider facts:

1. **Committed-capacity discount:** Apply the committed-capacity discount to spend remaining after the other optimization levers.
2. **DeepSeek pricing:** Use peak pricing for standard list rates and off-peak pricing for batch calculations.
3. **Mistral batch pricing:** Do not apply a batch optimization lever because an official batch rate was not readable in the available source material.
4. **Groq pricing:** Keep Groq model prices flagged as unverified until checked against the official provider documentation.
