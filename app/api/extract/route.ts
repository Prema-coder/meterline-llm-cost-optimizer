import OpenAI from "openai";
import { NextResponse } from "next/server";
import { runExtraction } from "@/lib/ai/extract";
import { toDraftLines } from "@/lib/ai/normalize";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { getEnv } from "@/lib/security/env";
import { reserveBudget, worstCaseCostUsd } from "@/lib/security/budget";
import { clientIp, limiters } from "@/lib/security/ratelimit";
import { IntakeRequestSchema } from "@/lib/validation/schemas";

export const runtime = "nodejs";
export const maxDuration = 25;

const MAX_OUTPUT_TOKENS = 900;
const MANUAL = "Fill in the form below instead; everything else works the same.";

export async function POST(req: Request) {
  const limit = limiters.extract.check(clientIp(req));
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, reason: "rate_limited", message: `Too many analyses from your network. Try again in ${Math.ceil(limit.retryAfterSec / 60)} min, or ${MANUAL.toLowerCase()}` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request", message: "Request body must be JSON." }, { status: 400 });
  }
  const parsed = IntakeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, reason: "bad_request", message: "Describe your workload in 10 to 1,500 characters." }, { status: 400 });
  }

  const env = getEnv();
  if (!env.OPENAI_API_KEY) {
    return NextResponse.json({ ok: false, reason: "ai_disabled", message: `AI intake is switched off. ${MANUAL}` });
  }

  const reserve = worstCaseCostUsd({
    promptChars: buildSystemPrompt().length + parsed.data.text.length,
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    model: env.OPENAI_MODEL,
  });
  const allowed = await reserveBudget(reserve, env.AI_DAILY_CAP_USD);
  if (!allowed) {
    return NextResponse.json({ ok: false, reason: "budget", message: `Today's free AI budget is used up. ${MANUAL}` });
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const result = await runExtraction(parsed.data.text, async (system, user) => {
    const res = await openai.chat.completions.create(
      {
        model: env.OPENAI_MODEL,
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      },
      { timeout: 15_000, maxRetries: 0 },
    );
    return res.choices[0]?.message?.content ?? "";
  });

  if (!result.ok) return NextResponse.json({ ok: false, reason: result.reason, message: result.message });
  return NextResponse.json({ ok: true, lines: toDraftLines(result.extraction), missing: result.extraction.missing });
}
