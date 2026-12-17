import { describe, expect, it } from "vitest";
import { runExtraction } from "@/lib/ai/extract";
import { toDraftLines } from "@/lib/ai/normalize";
import { ExtractionSchema, LeadSchema, WorkloadSchema } from "@/lib/validation/schemas";

const validJson = {
  lines: [
    { label: "support bot", provider: "openai", modelId: "gpt-6.3-astra", requestsPerMonth: 40000, avgInputTokens: null, avgOutputTokens: null, taskType: "chat", quality: null, prefixShare: 0.6, batchShare: 0, inferred: ["prefixShare", "modelId"] },
  ],
  missing: ["average tokens per request"],
};

describe("AI output validation", () => {
  it("accepts well-formed extraction output", () => {
    expect(ExtractionSchema.safeParse(validJson).success).toBe(true);
  });

  it("rejects out-of-range or malformed fields", () => {
    const bad = { lines: [{ ...validJson.lines[0], requestsPerMonth: -1 }], missing: [] };
    expect(ExtractionSchema.safeParse(bad).success).toBe(false);
    expect(ExtractionSchema.safeParse({ lines: [{ ...validJson.lines[0], prefixShare: 4 }] }).success).toBe(false);
    expect(ExtractionSchema.safeParse({ lines: [] }).success).toBe(false);
  });

  it("defaults nulls, flags them as inferred, and never keeps an unknown model id", () => {
    const parsed = ExtractionSchema.parse({ lines: [{ ...validJson.lines[0], modelId: "gpt-9000", provider: null }], missing: [] });
    const [line] = toDraftLines(parsed);
    expect(line.inferred).toEqual(expect.arrayContaining(["modelId", "avgInputTokens", "avgOutputTokens", "quality"]));
    expect(WorkloadSchema.safeParse({ lines: [line] }).success).toBe(true);
  });
});

describe("AI failure handling and manual fallback", () => {
  const text = "We run a support bot with 40k chats a month.";
  it("falls back when the API throws", async () => {
    const r = await runExtraction(text, async () => { throw new Error("503 upstream"); });
    expect(r).toMatchObject({ ok: false, reason: "api_error" });
    if (!r.ok) expect(r.message).toMatch(/fill in the form/i);
  });
  it("classifies timeouts", async () => {
    const r = await runExtraction(text, async () => { const e = new Error("aborted"); e.name = "AbortError"; throw e; });
    expect(r).toMatchObject({ ok: false, reason: "timeout" });
  });
  it("falls back on invalid JSON and on schema violations", async () => {
    expect(await runExtraction(text, async () => "not json")).toMatchObject({ ok: false, reason: "invalid_json" });
    expect(await runExtraction(text, async () => JSON.stringify({ lines: [{ requestsPerMonth: "lots" }] }))).toMatchObject({ ok: false, reason: "schema" });
  });
  it("parses JSON wrapped in a code fence", async () => {
    const r = await runExtraction(text, async () => "```json\n" + JSON.stringify(validJson) + "\n```");
    expect(r.ok).toBe(true);
  });
});

describe("lead validation", () => {
  it("rejects bad emails and normalises good ones", () => {
    expect(LeadSchema.safeParse({ email: "nope" }).success).toBe(false);
    expect(LeadSchema.parse({ email: " A@B.co " }).email).toBe("a@b.co");
  });
});
