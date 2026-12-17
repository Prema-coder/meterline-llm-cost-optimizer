"use client";

import { Trash2 } from "lucide-react";
import { MODELS, PROVIDER_LABELS, modelsFor } from "@/lib/pricing/models";
import { PROVIDERS, QUALITY_REQS, TASK_TYPES, type ProviderId, type WorkloadLine } from "@/types";
import type { ExtractableField } from "@/lib/validation/schemas";

const TASK_LABEL: Record<string, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};
const QUALITY_LABEL: Record<string, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

function Flag({ on }: { on: boolean }) {
  return on ? <span className="ml-1 rounded bg-waste/10 px-1.5 py-0.5 text-[10px] font-semibold text-waste" title="Guessed by the AI or defaulted. Check it.">inferred</span> : null;
}

interface Props {
  index: number;
  line: WorkloadLine;
  inferred: ExtractableField[];
  canRemove: boolean;
  onChange: (patch: Partial<WorkloadLine>, touched: ExtractableField[]) => void;
  onRemove: () => void;
}

export function LineEditor({ index, line, inferred, canRemove, onChange, onRemove }: Props) {
  const has = (f: ExtractableField) => inferred.includes(f);
  const id = (f: string) => `${line.id}-${f}`;
  const num = (f: keyof WorkloadLine & ExtractableField, scale = 1) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value === "" ? 0 : Number(e.target.value);
    onChange({ [f]: Number.isFinite(v) ? Math.max(0, v) / scale : 0 } as Partial<WorkloadLine>, [f]);
  };

  return (
    <fieldset className="rounded-lg border border-rule bg-white p-4">
      <legend className="px-2 text-sm font-semibold">Workload line {index + 1}</legend>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label" htmlFor={id("provider")}>Provider<Flag on={has("provider")} /></label>
          <select id={id("provider")} className="field" value={line.provider}
            onChange={(e) => {
              const p = e.target.value as ProviderId;
              onChange({ provider: p, modelId: modelsFor(p)[0].id }, ["provider", "modelId"]);
            }}>
            {PROVIDERS.map((p) => <option key={p} value={p}>{PROVIDER_LABELS[p]}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={id("model")}>Model<Flag on={has("modelId")} /></label>
          <select id={id("model")} className="field" value={line.modelId} onChange={(e) => onChange({ modelId: e.target.value }, ["modelId"])}>
            {MODELS.filter((m) => m.provider === line.provider).map((m) => <option key={m.id} value={m.id}>{m.name} ({m.class})</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={id("req")}>Requests per month<Flag on={has("requestsPerMonth")} /></label>
          <input id={id("req")} className="field num" type="number" min={0} inputMode="numeric" value={line.requestsPerMonth} onChange={num("requestsPerMonth")} />
        </div>
        <div>
          <label className="label" htmlFor={id("task")}>Task type<Flag on={has("taskType")} /></label>
          <select id={id("task")} className="field" value={line.taskType} onChange={(e) => onChange({ taskType: e.target.value as WorkloadLine["taskType"] }, ["taskType"])}>
            {TASK_TYPES.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={id("in")}>Avg input tokens<Flag on={has("avgInputTokens")} /></label>
          <input id={id("in")} className="field num" type="number" min={0} inputMode="numeric" value={line.avgInputTokens} onChange={num("avgInputTokens")} />
        </div>
        <div>
          <label className="label" htmlFor={id("out")}>Avg output tokens<Flag on={has("avgOutputTokens")} /></label>
          <input id={id("out")} className="field num" type="number" min={0} inputMode="numeric" value={line.avgOutputTokens} onChange={num("avgOutputTokens")} />
        </div>
        <div>
          <label className="label" htmlFor={id("quality")}>Quality requirement<Flag on={has("quality")} /></label>
          <select id={id("quality")} className="field" value={line.quality} onChange={(e) => onChange({ quality: e.target.value as WorkloadLine["quality"] }, ["quality"])}>
            {QUALITY_REQS.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor={id("prefix")}>Repeated prefix %<Flag on={has("prefixShare")} /></label>
            <input id={id("prefix")} className="field num" type="number" min={0} max={100} value={Math.round(line.prefixShare * 100)} onChange={num("prefixShare", 100)} />
          </div>
          <div>
            <label className="label" htmlFor={id("batch")}>Can wait 24h %<Flag on={has("batchShare")} /></label>
            <input id={id("batch")} className="field num" type="number" min={0} max={100} value={Math.round(line.batchShare * 100)} onChange={num("batchShare", 100)} />
          </div>
        </div>
      </div>
      {canRemove && (
        <button type="button" onClick={onRemove} className="mt-3 inline-flex items-center gap-1 text-xs text-mute hover:text-waste">
          <Trash2 size={14} aria-hidden="true" /> Remove line {index + 1}
        </button>
      )}
    </fieldset>
  );
}
