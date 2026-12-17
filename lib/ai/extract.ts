
import { ExtractionSchema, type Extraction } from "@/lib/validation/schemas";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompts";

export type CompleteFn = (system: string, user: string) => Promise<string>;

export type ExtractResult =
  | { ok: true; extraction: Extraction }
  | {
      ok: false;
      reason: "api_error" | "timeout" | "invalid_json" | "schema";
      message: string;
    };

const FALLBACK =
  "AI intake is unavailable right now. Fill in the form below instead; everything else works the same.";

/** Strip a ```json fence if the model added one, then parse. */
export function parseJson(raw: string): unknown {
  const trimmed = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  return JSON.parse(trimmed);
}

/**
 * Plain-English text -> validated structure.
 * Never throws: every failure becomes a typed result
 * so the caller can fall back to the manual form.
 */
export async function runExtraction(
  text: string,
  complete: CompleteFn,
): Promise<ExtractResult> {
  let raw: string;

  try {
    raw = await complete(
      buildSystemPrompt(),
      buildUserPrompt(text),
    );
  } catch (err: unknown) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "AbortError" ||
        /timeout|timed out/i.test(err.message));

    // Temporary diagnostic logging.
    // Never log API keys or request headers.
    if (err instanceof Error) {
      const apiError = err as Error & {
        status?: number;
        code?: string;
        type?: string;
      };

      console.error("[AI Extraction Error]", {
        name: apiError.name,
        message: apiError.message,
        status: apiError.status,
        code: apiError.code,
        type: apiError.type,
      });
    } else {
      console.error("[AI Extraction Error]: Unknown error");
    }

    return {
      ok: false,
      reason: isTimeout ? "timeout" : "api_error",
      message: FALLBACK,
    };
  }

  let json: unknown;

  try {
    json = parseJson(raw);
  } catch (err) {
    console.error("[AI Extraction JSON Error]", {
      message:
        err instanceof Error ? err.message : "Invalid JSON response",
    });

    return {
      ok: false,
      reason: "invalid_json",
      message: FALLBACK,
    };
  }

  const parsed = ExtractionSchema.safeParse(json);

  if (!parsed.success) {
    console.error("[AI Extraction Schema Error]", {
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
        code: issue.code,
      })),
    });

    return {
      ok: false,
      reason: "schema",
      message: FALLBACK,
    };
  }

  console.info("[AI Extraction Success]", {
    workloadCount: parsed.data.lines.length,
    missingCount: parsed.data.missing.length,
  });

  return {
    ok: true,
    extraction: parsed.data,
  };
}
