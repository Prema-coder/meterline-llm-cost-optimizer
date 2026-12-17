# RETRO.md

**Only you can write these.** They ask for specific bugs, reversals and prompt failures from your week, and reviewers check them against BUILD_LOG.md and git history. Each answer is 150 to 400 words. Disclosure for question 4 is mandatory; the notes below tell you what to disclose truthfully.

## 1. The hardest bug you hit, and how you found it
What you suspected, what you tried, what worked. (Write from your own debugging. If nothing was hard, say what was the closest thing.)

## 2. A decision you reversed during the week, and what changed your mind
...

## 3. How your intake prompt evolved
Show one input that broke an early version and how you fixed it. Keep the notes in PROMPTS.md as you go.

## 4. How you used AI coding tools
Which ones, for what, what you did not trust them with, and one time they were wrong and you caught it.

Starting point for a truthful disclosure: this repository's first draft (engine, API routes, UI, tests and documentation drafts) was generated with Claude in a single working session; you reviewed it and changed it. Say what you actually changed and verified. Things worth checking yourself because they were not verified against live services: the OpenAI call parameters (`max_completion_tokens`, JSON mode, the `gpt-6-luna` default), the Supabase migration on a real project, Resend delivery, Groq prices, and the OpenAI/DeepSeek tier placements (marked TODO in MODEL_TIERS.md). A real "AI was wrong and I caught it" example has to come from your own review. Do not invent one.

## 5. Self-rating (1 to 10)
- Discipline: _/10 — one sentence
- Code quality: _/10 — one sentence
- Design sense: _/10 — one sentence
- Problem-solving: _/10 — one sentence
- Product thinking: _/10 — one sentence
