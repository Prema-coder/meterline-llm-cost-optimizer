import { z } from "zod";
import { PROVIDERS, QUALITY_REQS, TASK_TYPES } from "@/types";

export const WorkloadLineSchema = z.object({
  id: z.string().min(1).max(64),
  provider: z.enum(PROVIDERS),
  modelId: z.string().min(1).max(80),
  requestsPerMonth: z.number().finite().min(0).max(5_000_000_000),
  avgInputTokens: z.number().finite().min(0).max(2_000_000),
  avgOutputTokens: z.number().finite().min(0).max(200_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQS),
  prefixShare: z.number().finite().min(0).max(1),
  batchShare: z.number().finite().min(0).max(1),
});

export const WorkloadSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(12),
});

export const EXTRACTABLE_FIELDS = [
  "provider",
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "quality",
  "prefixShare",
  "batchShare",
] as const;
export type ExtractableField = (typeof EXTRACTABLE_FIELDS)[number];

const nullableNum = (max: number) => z.number().finite().min(0).max(max).nullable();

export const ExtractedLineSchema = z.object({
  label: z.string().max(120).default(""),
  provider: z.enum(PROVIDERS).nullable(),
  modelId: z.string().max(80).nullable(),
  requestsPerMonth: nullableNum(5_000_000_000),
  avgInputTokens: nullableNum(2_000_000),
  avgOutputTokens: nullableNum(200_000),
  taskType: z.enum(TASK_TYPES).nullable(),
  quality: z.enum(QUALITY_REQS).nullable(),
  prefixShare: z.number().finite().min(0).max(1).nullable(),
  batchShare: z.number().finite().min(0).max(1).nullable(),
  /** Fields the model guessed instead of reading from the user's text. */
  inferred: z.array(z.enum(EXTRACTABLE_FIELDS)).default([]),
});

export const ExtractionSchema = z.object({
  lines: z.array(ExtractedLineSchema).min(1).max(8),
  missing: z.array(z.string().max(200)).max(10).default([]),
});

export type ExtractedLine = z.infer<typeof ExtractedLineSchema>;
export type Extraction = z.infer<typeof ExtractionSchema>;

export const LeadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(120).optional().default(""),
  spendBand: z.enum(["", "<1k", "1k-10k", "10k-50k", "50k+"]).optional().default(""),
  priceAlerts: z.boolean().optional().default(false),
  reportId: z.string().regex(/^[A-Za-z0-9_-]{8,24}$/).optional(),
  lines: WorkloadSchema.shape.lines.optional(),
  /** Honeypot: real users never fill this in. */
  website: z.string().max(0).optional().default(""),
});

export const INTAKE_MAX_CHARS = 1500;
export const IntakeRequestSchema = z.object({ text: z.string().trim().min(10).max(INTAKE_MAX_CHARS) });
