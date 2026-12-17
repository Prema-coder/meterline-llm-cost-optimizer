import { buildReport } from "@/lib/calculations/engine";
import type { WorkloadLine } from "@/types";

/** The example from the brief: a support bot plus a nightly ticket-tagging job, both on a frontier model. */
export const SAMPLE_LINES: WorkloadLine[] = [
  { id: "s1", provider: "anthropic", modelId: "claude-fable-5-2", requestsPerMonth: 40_000, avgInputTokens: 4_000, avgOutputTokens: 500, taskType: "chat", quality: "good_enough", prefixShare: 0.7, batchShare: 0 },
  { id: "s2", provider: "anthropic", modelId: "claude-fable-5-2", requestsPerMonth: 200_000, avgInputTokens: 600, avgOutputTokens: 40, taskType: "classification", quality: "good_enough", prefixShare: 0.5, batchShare: 1 },
];

export const sampleReport = () => buildReport(SAMPLE_LINES);
