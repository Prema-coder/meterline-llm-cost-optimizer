"use client";

import { useState } from "react";
import type { Report, WorkloadLine } from "@/types";

export function LeadForm({ lines, report, reportId }: { lines: WorkloadLine[]; report: Report; reportId?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const low = report.verdict === "low" || report.verdict === "efficient";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: f.get("email"),
          company: f.get("company") ?? "",
          role: f.get("role") ?? "",
          spendBand: f.get("spendBand") ?? "",
          priceAlerts: f.get("priceAlerts") === "on" || low,
          website: f.get("website") ?? "",
          reportId,
          lines: reportId ? undefined : lines,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message ?? "Something went wrong.");
      setState("done");
      setMsg(data.emailSent ? "Saved. Check your inbox for the report link." : `Saved. Your report link: ${data.url}`);
    } catch (err) {
      setState("error");
      setMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (state === "done") return <p className="rounded-lg bg-white p-5 text-sm" role="status">{msg}</p>;

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-lg bg-white p-5" aria-labelledby="save-title">
      <h3 id="save-title" className="font-semibold">{low ? "Tell me when prices drop for my stack" : "Save this report"}</h3>
      <p className="text-xs text-mute">We ask for your email only now that you have seen the results. We store your workload numbers and email; the public link never shows your email or company.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="email">Email (required)</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
        <div><label className="label" htmlFor="company">Company (optional)</label><input id="company" name="company" className="field" maxLength={120} autoComplete="organization" /></div>
        <div><label className="label" htmlFor="role">Role (optional)</label><input id="role" name="role" className="field" maxLength={120} /></div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="spendBand">Monthly LLM spend (optional)</label>
          <select id="spendBand" name="spendBand" className="field" defaultValue="">
            <option value="">Prefer not to say</option><option value="<1k">Under $1k</option><option value="1k-10k">$1k to $10k</option><option value="10k-50k">$10k to $50k</option><option value="50k+">Over $50k</option>
          </select>
        </div>
      </div>
      <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {!low && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="priceAlerts" /> Email me if provider price changes affect my savings</label>}
      <button className="btn" disabled={state === "sending"}>{state === "sending" ? "Saving..." : low ? "Notify me" : "Save report and email me the link"}</button>
      {state === "error" && <p role="alert" className="text-sm text-waste">{msg}</p>}
    </form>
  );
}
