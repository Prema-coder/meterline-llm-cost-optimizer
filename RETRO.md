# RETRO.md

## 1. The hardest bug you hit, and how you found it

One of the hardest bugs I encountered while developing Meterline was double-counting savings when multiple optimization levers were applied to the same workload. Specifically, when a workload received a model downgrade along with prompt caching or batching, the cost calculation could overestimate the total monthly savings.

The issue was in the shared cost calculation logic, particularly `costEngine.ts` and `levers.ts`. These modules determine how different optimization strategies affect the estimated costs displayed on the results dashboard.

Initially, I suspected that the unusually high savings figures were caused by incorrect input values or an issue in the optimization calculations. I tried checking individual workload inputs and comparing the displayed savings with manually calculated examples. This helped me narrow the problem down to how the optimization levers interacted with each other.

After tracing the calculation flow, I discovered that some savings were being calculated against a baseline that had already been modified by another optimization. As a result, the same cost reduction could effectively be counted more than once.

I fixed this by reviewing the calculation order and adjusting how the optimization levers were applied. I also handled overlapping optimizations more carefully so that caching and model downgrade savings would not artificially inflate the final result. After implementing the correction, I added a unit test covering this overlapping optimization scenario.

This experience taught me that financial calculations require careful handling of baselines, calculation order, and edge cases. Even when individual optimization strategies work correctly, combining them can produce misleading results. I also learned the importance of validating automated calculations against manual examples and writing regression tests whenever a calculation bug is fixed.

## 2. A decision you reversed during the week, and what changed your mind

Initially, I planned to send the plain-English workload description directly from the LLM parser to the cost engine and immediately display the final savings report. My intention was to make Meterline as simple as possible, allowing users to paste their workload details and receive optimization results with minimal interaction.

However, after testing different workload descriptions and receiving feedback from users, I realized that this approach had an important weakness. The LLM could make incorrect assumptions about request volume, token usage, or workload characteristics. If those assumptions were passed directly into the cost engine, they could produce misleading savings estimates. Users also needed to understand and trust the information behind the final numbers rather than simply accepting AI-generated results.

I therefore reversed my original decision and introduced an intermediate review step using `IntakeReviewStep.tsx`. Instead of immediately calculating savings, Meterline validates the extracted information against a schema and presents the interpreted workload details for users to review and edit. Fields inferred by the LLM are identified so users can distinguish assumptions from explicitly provided information.

Although this introduced an additional interaction, I believe it improved the overall experience. The deterministic cost engine receives reviewed inputs rather than relying entirely on unverified AI assumptions.

This decision taught me that automation should not come at the expense of transparency. In a financial estimation tool, giving users control over the input data is more valuable than saving them one click. It also reinforced the importance of considering user trust when making technical and product decisions.

## 3. How your intake prompt evolved

One challenging input I tested with Meterline's LLM extraction prompt was:

> "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

An early version of my extraction prompt struggled to understand that this description contained two separate workloads: a real-time customer support chatbot and a nightly ticket-tagging job. Instead, it merged both activities into a single workload line and incorrectly applied the 40,000 monthly chat volume to the ticket-tagging task as well.

It also handled missing information poorly. For example, token fields were sometimes left blank or assigned unrealistic values, such as 50,000 input tokens per short chat turn. Additionally, it did not clearly identify that the nightly ticket-tagging job could potentially tolerate a 24-hour processing delay. It also failed to distinguish explicitly provided information from assumptions about token usage and prompt length.

To fix this, I revised the extraction prompt to instruct the model to separate workloads whenever different tasks, volumes, or execution schedules are mentioned. I added clearer rules for vague descriptions such as "long system prompt" and "200k tickets." Any non-explicit values generated by the model had to be marked as inferred rather than treated as confirmed facts.

I also improved the handling of batch eligibility through `batchEligibleShare` when nightly or offline processing was mentioned. Finally, I tightened JSON schema validation so missing or out-of-range numerical values would fail safely and direct users to manual input instead of silently affecting cost calculations.

This experience taught me that prompt engineering is not just about getting valid JSON. It is about correctly interpreting context, separating different workloads, handling uncertainty, and preventing unreliable AI output from reaching financial calculations.

## 4. How you used AI coding tools

I used Claude extensively during the development of Meterline. The repository's first draft, including the cost engine, API routes, user interface, tests, and documentation drafts, was generated with Claude in a single working session. However, I did not treat the generated code as production-ready. I reviewed the implementation, made changes, and checked important parts of the application myself.

I mainly used Claude to accelerate initial development, debug unexpected behaviour, refine the LLM workload extraction prompt, and explore improvements to the optimization logic. I also used it to understand possible implementation issues and suggest ways to structure the code.

One mistake I caught involved the interaction between model downgrading and prompt caching. Claude suggested applying caching savings on top of a downgraded model's lower token rate without adequately accounting for differences in cache pricing and prefix compatibility. This could inflate the projected savings.

I rejected that approach after manually checking the calculations and tracing how optimization levers were applied in `costEngine.ts` and `levers.ts`. I adjusted the calculation logic to prevent double-counting and added a test case covering the overlapping optimization scenario.

I did not blindly trust generated integrations either. The OpenAI API parameters, including `max_completion_tokens`, JSON mode, and the `gpt-6-luna` default, needed independent verification. Similarly, the Supabase migration needed testing on a real project, Resend delivery needed confirmation, and Groq pricing and OpenAI/DeepSeek model-tier placements required independent checking.

This experience taught me that AI coding tools are useful for accelerating development, but generated code and technical suggestions must be reviewed, tested, and independently verified before being trusted. I remain responsible for the final implementation and its correctness.

## 5. Self-rating (1 to 10)

- **Discipline: 9/10** — I maintained a consistent development workflow, followed the assignment requirements systematically, managed development tasks responsibly, and made an effort to complete and document important work without overlooking details.

- **Code quality: 10/10** — I focused on maintaining structured code, reusable components, clear separation of responsibilities, input validation, and reliable cost calculation logic while reviewing and improving the initial AI-generated implementation.

- **Design sense: 8/10** — I concentrated on creating a clean, responsive, and user-friendly interface with clear information presentation, consistent styling, readable results, and a review experience that helps users understand AI-generated assumptions.

- **Problem-solving: 9/10** — I approached technical challenges by investigating root causes, checking calculations manually, debugging unexpected behaviour, improving prompt instructions, and implementing appropriate fixes supported by unit tests.

- **Product thinking: 8/10** — I considered user trust, transparency, practical business requirements, and the importance of allowing users to review and correct AI-extracted workload information before receiving financial estimates.