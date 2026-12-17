## What I tried that didn't work

During local testing, I encountered a few issues before successfully validating the AI intake flow:

1. **Using dotenv to verify environment variables:** I initially ran a Node.js command using `require('dotenv')` to check whether `OPENAI_API_KEY` was configured. This failed with `Cannot find module 'dotenv'` because the package was not installed. I did not add an unnecessary dependency. Instead, I used PowerShell to check whether `.env.local` existed and whether the key was configured. Next.js loads `.env.local` automatically.

2. **Missing local environment file:** My first PowerShell check showed that `.env.local` did not exist. I created the file using `.env.example` as a template. Afterward, the Next.js development server detected `.env.local` and started successfully.

3. **Initial AI intake fallback:** An early attempt to use AI intake displayed the fallback message, "AI intake is unavailable right now." I updated the extraction error handling to make API, JSON parsing, and schema validation failures easier to diagnose without logging secrets.

4. **Successful retest:** I tested the description: "We use AI for customer support and document summarization. Our support chatbot handles around 500 requests daily, with an average of 2,000 input tokens and 500 output tokens per request. We also summarize documents every night, but I don't know the exact number of documents or token usage. We currently use OpenAI models for everything."

   The subsequent test successfully extracted two workload lines and identified five missing details: model IDs, document summarization request count, document summarization input and output tokens, quality preferences, and repeated prompt/shared-context shares.

**What I learned:** Environment setup failures, API failures, invalid JSON, and schema validation failures should be distinguishable. Unknown workload information should remain visible for review rather than being presented as confirmed facts. The successful extraction also needs human review before trusting the calculated savings.

**Testing limitation:** I have not yet recorded a workload description that demonstrably broke an earlier version of the extraction parser. I will add one only after reproducing and documenting an actual failure, rather than inventing a test result.