import { ExtractionSchema, type Extraction } from "@/lib/validation/schemas";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompts";

export type CompleteFn = (system: string, user: string) => Promise<string>;

export type ExtractResult =
  | { ok: true; extraction: Extraction }
  | { ok: false; reason: "api_error" | "timeout" | "invalid_json" | "schema"; message: string };

const FALLBACK = "AI intake is unavailable right now. Fill in the form below instead; everything else works the same.";

/** Strip a ```json fence if the model added one, then parse. */
export function parseJson(raw: string): unknown {
  const trimmed = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(trimmed);
}

/**
 * Plain-English text -> validated structure. Never throws: every failure becomes a typed result
 * so the caller can fall back to the manual form.
 */
export async function runExtraction(text: string, complete: CompleteFn): Promise<ExtractResult> {
  let raw: string;
  try {
    raw = await complete(buildSystemPrompt(), buildUserPrompt(text));
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === "AbortError" || /timeout|timed out/i.test(err.message));
    return { ok: false, reason: isTimeout ? "timeout" : "api_error", message: FALLBACK };
  }

  let json: unknown;
  try {
    json = parseJson(raw);
  } catch {
    return { ok: false, reason: "invalid_json", message: FALLBACK };
  }

  const parsed = ExtractionSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "schema", message: FALLBACK };
  return { ok: true, extraction: parsed.data };
}
