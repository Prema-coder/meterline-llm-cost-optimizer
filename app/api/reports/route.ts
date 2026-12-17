import { NextResponse } from "next/server";
import { buildReport } from "@/lib/calculations/engine";
import { saveReport, StorageUnavailableError } from "@/lib/database/reports";
import { getEnv } from "@/lib/security/env";
import { clientIp, limiters } from "@/lib/security/ratelimit";
import { WorkloadSchema } from "@/lib/validation/schemas";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const limit = limiters.reports.check(clientIp(req));
  if (!limit.allowed) {
    return NextResponse.json({ ok: false, message: "Too many reports from your network. Try again later." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Request body must be JSON." }, { status: 400 });
  }
  const parsed = WorkloadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, message: "Workload is invalid." }, { status: 400 });

  // The server recomputes the report. The client's numbers are never trusted or stored.
  const report = buildReport(parsed.data.lines);
  try {
    const id = await saveReport(parsed.data.lines, report);
    return NextResponse.json({ ok: true, id, url: `${getEnv().NEXT_PUBLIC_SITE_URL}/report/${id}` });
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ ok: false, message: "Sharing is not available: storage is not configured." }, { status: 503 });
    }
    console.error("report save failed", err);
    return NextResponse.json({ ok: false, message: "Could not save the report. Try again." }, { status: 500 });
  }
}
