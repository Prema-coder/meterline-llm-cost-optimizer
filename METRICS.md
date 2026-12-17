# METRICS.md

## North Star: qualified savings reports per week
A **qualified report** is a completed audit that shows at least $1,000/month in savings **and** has a saved email. It counts the exact moment Billtrim creates value for Meterline (a buyer with a real problem who identified themselves) and for the user (a number they trust enough to save). People use this tool a few times a year, so a per-user activity metric like daily actives would measure the wrong thing.

## Three input metrics
1. **Audit completion rate** = audits that reach the results page / sessions that open the optimizer. If people cannot finish the form, nothing downstream matters. Plain-English intake exists to raise this.
2. **Save rate on high-savings results** = emails saved / results showing over $1,000/month. This is the trust metric: a person who believes the number gives an email.
3. **Share rate** = public links created / completed audits. Shared reports are the growth loop; each one is a free landing page for a new visitor.

## What to instrument first
Four events, anonymous, no prompts stored: `optimizer_opened`, `audit_completed` (with total savings band and whether AI intake was used), `report_shared`, `lead_saved`. Add `intake_fallback` with its reason (timeout, invalid JSON, budget, rate limit) so AI failures are visible rather than silent. A weekly Supabase query on `reports` and `leads` gives the north star with no analytics vendor.

## Numbers that would change direction
- **Completion below 20% after 300 sessions:** the form is the problem. Cut fields to four and lean harder on intake.
- **Save rate below 8% on high-savings results:** people do not trust the number. Spend the next week on source links and a worked example, not on traffic.
- **Fewer than 1 in 20 qualified reports books a call:** the tool is generating curiosity, not buyers. Move effort from top-of-funnel posts to the Meterline gateway-embedded channel.
- **AI intake failing on more than 15% of attempts:** fix the prompt before anything else; it is the headline feature.
- **Under 10 qualified reports a week by week 6:** stop adding features and run 10 more customer conversations to find out who actually has this problem.
