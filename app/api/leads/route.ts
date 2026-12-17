import { NextResponse } from "next/server";
import { Resend } from "resend";
import { buildReport } from "@/lib/calculations/engine";
import { reportExists, saveLead, saveReport, StorageUnavailableError } from "@/lib/database/reports";
import { usd } from "@/lib/format";
import { getEnv } from "@/lib/security/env";
import { clientIp, limiters } from "@/lib/security/ratelimit";
import { LeadSchema } from "@/lib/validation/schemas";

export const runtime = "nodejs";

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

export async function POST(req: Request) {
  const limit = limiters.leads.check(clientIp(req));
  if (!limit.allowed) {
    return NextResponse.json({ ok: false, message: "Too many submissions from your network. Try again later." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Request body must be JSON." }, { status: 400 });
  }
  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, message: "Enter a valid email address." }, { status: 400 });
  const lead = parsed.data;

  // Honeypot filled in: pretend success so bots learn nothing.
  if (lead.website) return NextResponse.json({ ok: true, emailSent: false });

  const env = getEnv();
  try {
    let publicId = lead.reportId;
    let savings = 0;
    if (!publicId) {
      if (!lead.lines) return NextResponse.json({ ok: false, message: "Missing workload." }, { status: 400 });
      const report = buildReport(lead.lines);
      savings = report.totals.monthlySavings;
      publicId = await saveReport(lead.lines, report);
    }
    const reportRowId = await reportExists(publicId);
    await saveLead({
      reportRowId,
      email: lead.email,
      company: lead.company,
      role: lead.role,
      spendBand: lead.spendBand,
      priceAlerts: lead.priceAlerts,
    });

    const url = `${env.NEXT_PUBLIC_SITE_URL}/report/${publicId}`;
    let emailSent = false;
    if (env.RESEND_API_KEY) {
      const resend = new Resend(env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: env.EMAIL_FROM,
        to: lead.email,
        subject: savings > 0 ? `Your Billtrim report: ${usd(savings)}/month in potential savings` : "Your Billtrim report",
        html: `<p>Your LLM cost report is saved.</p><p><a href="${escapeHtml(url)}">Open your report</a></p><p style="color:#566574;font-size:12px">Prices checked against official provider pages. Billtrim is a free tool by Meterline.</p>`,
      });
      emailSent = !error;
      if (error) console.error("resend failed", error.message);
    }
    return NextResponse.json({ ok: true, url, emailSent });
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ ok: false, message: "Saving is not available: storage is not configured." }, { status: 503 });
    }
    console.error("lead save failed", err);
    return NextResponse.json({ ok: false, message: "Could not save your details. Try again." }, { status: 500 });
  }
}
