"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { LineEditor } from "@/components/optimizer/LineEditor";
import { LeadForm } from "@/components/results/LeadForm";
import { ResultsDashboard } from "@/components/results/ResultsDashboard";
import { blankLine, type DraftLine } from "@/lib/ai/normalize";
import { DEFAULT_ASSUMPTIONS } from "@/lib/calculations/assumptions";
import { buildReport } from "@/lib/calculations/engine";
import { INTAKE_MAX_CHARS, WorkloadSchema, type ExtractableField } from "@/lib/validation/schemas";
import type { WorkloadLine } from "@/types";

const STORAGE_KEY = "billtrim:v1";
const EXAMPLES = [
  "We run a support bot on a GPT-4-class model, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.",
  "Internal code review assistant on Claude Sonnet, 15,000 requests a month, around 6k tokens in and 800 out, shared repo context in every prompt.",
  "RAG search over our docs with Gemini, 300k queries a month, 3k tokens in, 300 out. Answers must be good but not perfect.",
];

type Inferred = Record<string, ExtractableField[]>;
type Intake = { state: "idle" | "loading" | "error" | "ok"; message: string; missing: string[] };

export function OptimizerApp() {
  const [lines, setLines] = useState<WorkloadLine[]>(() => [blankLine()]);
  const [inferred, setInferred] = useState<Inferred>({});
  const [text, setText] = useState("");
  const [intake, setIntake] = useState<Intake>({ state: "idle", message: "", missing: [] });
  const [calculated, setCalculated] = useState(false);
  const [cacheHit, setCacheHit] = useState(DEFAULT_ASSUMPTIONS.cacheHitMax);
  const [routing, setRouting] = useState(DEFAULT_ASSUMPTIONS.routingMultiplier);
  const [reportId, setReportId] = useState<string | undefined>();
  const [shareMsg, setShareMsg] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // Persist form state across reloads. Wrapped in try/catch: storage can be blocked or full.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = WorkloadSchema.safeParse(JSON.parse(raw).workload);
        if (parsed.success) setLines(parsed.data.lines);
        const t = JSON.parse(raw).text;
        if (typeof t === "string") setText(t.slice(0, INTAKE_MAX_CHARS));
      }
    } catch {
      /* ignore corrupt or blocked storage */
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ workload: { lines }, text }));
    } catch {
      /* ignore */
    }
  }, [lines, text, hydrated]);

  const report = useMemo(
    () => (calculated ? buildReport(lines, { ...DEFAULT_ASSUMPTIONS, cacheHitMax: cacheHit, routingMultiplier: routing }) : null),
    [calculated, lines, cacheHit, routing],
  );

  function patchLine(id: string, patch: Partial<WorkloadLine>, touched: ExtractableField[]) {
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setInferred((m) => ({ ...m, [id]: (m[id] ?? []).filter((f) => !touched.includes(f)) }));
    setCalculated(false);
    setReportId(undefined);
  }

  async function analyze() {
    setIntake({ state: "loading", message: "", missing: [] });
    try {
      const res = await fetch("/api/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const data = await res.json();
      if (!data.ok) {
        setIntake({ state: "error", message: data.message ?? "AI intake failed. Fill in the form below instead.", missing: [] });
        return;
      }
      const drafts = data.lines as DraftLine[];
      setLines(drafts.map(({ label: _l, inferred: _i, ...line }) => line));
      setInferred(Object.fromEntries(drafts.map((d) => [d.id, d.inferred])));
      setCalculated(false);
      setIntake({ state: "ok", message: `Extracted ${drafts.length} workload line${drafts.length > 1 ? "s" : ""}. Review and edit, then calculate. Fields marked "inferred" were guessed.`, missing: data.missing ?? [] });
    } catch {
      setIntake({ state: "error", message: "Could not reach AI intake. Fill in the form below instead.", missing: [] });
    }
  }

  async function share() {
    setShareMsg("Saving...");
    try {
      const res = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines }) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message ?? "Could not create a link.");
      setReportId(data.id);
      setShareMsg(data.url);
      try { await navigator.clipboard.writeText(data.url); } catch { /* clipboard may be blocked */ }
    } catch (e) {
      setShareMsg(e instanceof Error ? e.message : "Could not create a link.");
    }
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="intake-title" className="rounded-lg bg-white p-5">
        <h2 id="intake-title" className="flex items-center gap-2 font-semibold"><Sparkles size={16} aria-hidden="true" /> Describe your workload in plain English</h2>
        <p className="mt-1 text-xs text-mute">AI only reads your description into the form below. Every number in the audit comes from fixed price tables and deterministic code.</p>
        <label htmlFor="intake" className="sr-only">Workload description</label>
        <textarea id="intake" className="field mt-3 h-28" maxLength={INTAKE_MAX_CHARS} value={text} onChange={(e) => setText(e.target.value)} placeholder={EXAMPLES[0]} />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button className="btn" onClick={analyze} disabled={text.trim().length < 10 || intake.state === "loading"}>{intake.state === "loading" ? "Analyzing..." : "Analyze workload"}</button>
          <span className="num text-xs text-mute">{text.length}/{INTAKE_MAX_CHARS}</span>
          <span className="text-xs text-mute">Try:</span>
          {EXAMPLES.map((ex, i) => <button key={i} type="button" className="rounded border border-rule px-2 py-1 text-xs hover:border-ink" onClick={() => setText(ex)}>Example {i + 1}</button>)}
        </div>
        <div aria-live="polite">
          {intake.state === "error" && <p className="mt-3 rounded bg-waste/10 p-3 text-sm text-waste" role="alert">{intake.message}</p>}
          {intake.state === "ok" && (
            <div className="mt-3 rounded bg-save/10 p-3 text-sm">
              <p>{intake.message}</p>
              {intake.missing.length > 0 && <p className="mt-1 text-mute">Not in your description: {intake.missing.join("; ")}.</p>}
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="form-title" className="space-y-4">
        <h2 id="form-title" className="font-semibold">Your workload</h2>
        {lines.map((l, i) => (
          <LineEditor key={l.id} index={i} line={l} inferred={inferred[l.id] ?? []} canRemove={lines.length > 1}
            onChange={(p, t) => patchLine(l.id, p, t)}
            onRemove={() => { setLines((ls) => ls.filter((x) => x.id !== l.id)); setCalculated(false); }} />
        ))}
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-ghost gap-1" disabled={lines.length >= 12} onClick={() => { setLines((ls) => [...ls, blankLine()]); setCalculated(false); }}><Plus size={16} aria-hidden="true" /> Add line</button>
          <button type="button" className="btn" onClick={() => setCalculated(true)}>Calculate savings</button>
        </div>
      </section>

      {report && (
        <section aria-labelledby="results-title" className="space-y-6">
          <h2 id="results-title" className="text-2xl font-semibold">Your audit</h2>
          <div className="grid gap-4 rounded-lg bg-white p-4 text-sm sm:grid-cols-2">
            <div>
              <label htmlFor="whatif-cache" className="label">What if cache hit rate tops out at {Math.round(cacheHit * 100)}%</label>
              <input id="whatif-cache" type="range" min={0} max={97} value={Math.round(cacheHit * 100)} onChange={(e) => setCacheHit(Number(e.target.value) / 100)} className="w-full" />
            </div>
            <div>
              <label htmlFor="whatif-route" className="label">What if routing handles {Math.round(routing * 100)}% of the default split</label>
              <input id="whatif-route" type="range" min={0} max={150} value={Math.round(routing * 100)} onChange={(e) => setRouting(Number(e.target.value) / 100)} className="w-full" />
            </div>
          </div>
          <ResultsDashboard report={report} lines={lines} />
          <div className="rounded-lg bg-white p-5">
            <h3 className="font-semibold">Share this report</h3>
            <p className="text-xs text-mute">Creates a public link with your models, volumes and savings. No email or company name.</p>
            <button className="btn-ghost mt-3" onClick={share}>Create public link</button>
            {shareMsg && <p className="mt-2 break-all text-sm" role="status">{shareMsg}</p>}
          </div>
          <LeadForm lines={lines} report={report} reportId={reportId} />
        </section>
      )}
    </div>
  );
}
