import { randomBytes } from "node:crypto";
import { getSupabase } from "@/lib/database/supabase";
import type { Report, WorkloadLine } from "@/types";

export function newPublicId(): string {
  return randomBytes(8).toString("base64url");
}

export class StorageUnavailableError extends Error {
  constructor() {
    super("Storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }
}

export async function saveReport(lines: WorkloadLine[], report: Report): Promise<string> {
  const db = getSupabase();
  if (!db) throw new StorageUnavailableError();
  const publicId = newPublicId();

  const { data, error } = await db
    .from("reports")
    .insert({
      public_id: publicId,
      pricing_version: report.pricingVersion,
      current_monthly: report.totals.current,
      optimized_monthly: report.totals.optimized,
      monthly_savings: report.totals.monthlySavings,
      result: report,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`Could not save report: ${error?.message ?? "unknown error"}`);

  const rows = lines.map((l, i) => ({
    report_id: data.id,
    position: i,
    provider: l.provider,
    model_id: l.modelId,
    requests_per_month: l.requestsPerMonth,
    avg_input_tokens: l.avgInputTokens,
    avg_output_tokens: l.avgOutputTokens,
    task_type: l.taskType,
    quality: l.quality,
    prefix_share: l.prefixShare,
    batch_share: l.batchShare,
  }));
  const { error: lineErr } = await db.from("workload_lines").insert(rows);
  if (lineErr) throw new Error(`Could not save workload lines: ${lineErr.message}`);
  return publicId;
}

export interface PublicReport {
  publicId: string;
  createdAt: string;
  lines: WorkloadLine[];
  report: Report;
}

/** Public-safe read. Selects workload and results only: never leads, emails or company names. */
export async function getPublicReport(publicId: string): Promise<PublicReport | null> {
  if (!/^[A-Za-z0-9_-]{8,24}$/.test(publicId)) return null;
  const db = getSupabase();
  if (!db) return null;
  const { data, error } = await db
    .from("reports")
    .select("id, public_id, created_at, result, workload_lines(position, provider, model_id, requests_per_month, avg_input_tokens, avg_output_tokens, task_type, quality, prefix_share, batch_share)")
    .eq("public_id", publicId)
    .maybeSingle();
  if (error || !data) return null;

  type Row = {
    position: number;
    provider: WorkloadLine["provider"];
    model_id: string;
    requests_per_month: number;
    avg_input_tokens: number;
    avg_output_tokens: number;
    task_type: WorkloadLine["taskType"];
    quality: WorkloadLine["quality"];
    prefix_share: number;
    batch_share: number;
  };
  const rows = ((data.workload_lines ?? []) as Row[]).sort((a, b) => a.position - b.position);
  const lines: WorkloadLine[] = rows.map((r) => ({
    id: `p${r.position}`,
    provider: r.provider,
    modelId: r.model_id,
    requestsPerMonth: Number(r.requests_per_month),
    avgInputTokens: Number(r.avg_input_tokens),
    avgOutputTokens: Number(r.avg_output_tokens),
    taskType: r.task_type,
    quality: r.quality,
    prefixShare: Number(r.prefix_share),
    batchShare: Number(r.batch_share),
  }));
  return { publicId: data.public_id, createdAt: data.created_at, lines, report: data.result as Report };
}

export async function reportExists(publicId: string): Promise<string | null> {
  const db = getSupabase();
  if (!db) return null;
  const { data } = await db.from("reports").select("id").eq("public_id", publicId).maybeSingle();
  return data?.id ?? null;
}

export async function saveLead(input: {
  reportRowId: string | null;
  email: string;
  company: string;
  role: string;
  spendBand: string;
  priceAlerts: boolean;
}): Promise<void> {
  const db = getSupabase();
  if (!db) throw new StorageUnavailableError();
  const { error } = await db.from("leads").insert({
    report_id: input.reportRowId,
    email: input.email,
    company: input.company || null,
    role: input.role || null,
    spend_band: input.spendBand || null,
    price_alerts: input.priceAlerts,
  });
  if (error) throw new Error(`Could not save lead: ${error.message}`);
}
