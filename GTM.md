# GTM.md

> Draft written from the product's logic. Edit it with what you actually find when you talk to people; check every community name exists and allows self-promotion before relying on it.

## Target user
A **Head of Engineering or founding/staff engineer at a Seed to Series B startup (10 to 80 people)** whose product calls an LLM API in production and whose monthly bill has passed roughly $3,000. They picked one frontier model at launch and have never revisited it. They are not buying yet; they are being asked by a CFO or co-founder "why did this line triple?"

## The moment they search
The invoice jumps, or a finance review flags "AI spend". They search for things like "reduce OpenAI API cost", "Claude vs GPT cost per request", "is prompt caching worth it", "batch API discount". They want a number fast, from a source that shows its prices.

## Where they spend time
- Hacker News (Show HN, and the comments on any LLM-pricing post)
- X: the AI-engineer circle around people who post eval and cost threads
- Reddit: r/LLMDevs, r/OpenAI, r/ClaudeAI, r/LocalLLaMA
- Discords/Slacks: Latent Space, LLMOps Community, Indie Hackers
- Newsletters: TLDR AI, Ben's Bites, Latent Space

## First 100 users in 30 days, no paid budget
1. **Week 1: ship and seed the sample.** Post a Show HN titled around the question, not the tool ("What should your LLM bill be?") with a real shared report from the example workload. Reply to every comment within the hour. Target 25 completed audits.
2. **Weeks 1 to 3: answer the pricing questions.** Find 10 existing threads per week asking about model cost or caching. Answer with the actual arithmetic and a shared-report link as the worked example, never a bare link. Target 25 audits.
3. **Week 2: DM 40 engineers who publicly complained about an LLM bill.** Offer to run their numbers by hand. Each is also a customer conversation for CUSTOMER_CONVERSATIONS.md. Target 15 audits.
4. **Weeks 2 to 4: the share loop.** Every report page has a one-click "Audit your own workload" button and a link preview showing the savings figure. Ask each early user to post their own number. Target 20 audits from shares.
5. **Weeks 3 to 4: a launch thread on X** with three screenshots of real (permissioned) reports. Target 15 audits.

## A channel only Meterline has
Meterline's gateway already sees each customer's request volume and token sizes. Put an audit link in the gateway onboarding and monthly usage emails with the workload **pre-filled from their real traffic**. Competitors without traffic data cannot produce an audit that needs no typing, and Meterline's own users are warm leads for committed capacity.

## Week-one numbers
- 300 visitors; 35% start an audit; 100 completed audits
- 40% of completed audits reach the results page and 15% leave an email (15 emails)
- 10% of audits show over $1,000/month in savings (10 audits)
- 1 or 2 sales calls booked
- 10% of reports shared by link

If completion is below 20% the form is too long; if emails are below 8% the results page is not persuasive enough. Fix those before buying any attention.
