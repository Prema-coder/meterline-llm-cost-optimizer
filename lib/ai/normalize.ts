import { MODELS, getModel, modelsFor } from "@/lib/pricing/models";
import type { ExtractableField, Extraction } from "@/lib/validation/schemas";
import type { ProviderId, QualityReq, TaskType, WorkloadLine } from "@/types";

export interface DraftLine extends WorkloadLine {
  label: string;
  /** Fields the AI guessed, or that we had to default because the text did not say. */
  inferred: ExtractableField[];
}

export const DEFAULTS = {
  provider: "openai" as ProviderId,
  requestsPerMonth: 10_000,
  avgInputTokens: 1_500,
  avgOutputTokens: 400,
  taskType: "chat" as TaskType,
  quality: "good_enough" as QualityReq,
  prefixShare: 0.3,
  batchShare: 0,
};

let counter = 0;
export function newLineId(): string {
  counter += 1;
  return `l${Date.now().toString(36)}${counter}`;
}

export function blankLine(): WorkloadLine {
  const model = modelsFor(DEFAULTS.provider)[0];
  return {
    id: newLineId(),
    provider: DEFAULTS.provider,
    modelId: model.id,
    requestsPerMonth: DEFAULTS.requestsPerMonth,
    avgInputTokens: DEFAULTS.avgInputTokens,
    avgOutputTokens: DEFAULTS.avgOutputTokens,
    taskType: DEFAULTS.taskType,
    quality: DEFAULTS.quality,
    prefixShare: DEFAULTS.prefixShare,
    batchShare: DEFAULTS.batchShare,
  };
}

/**
 * Turn validated extraction output into editable form lines. Anything the model left null is
 * filled with a default and marked inferred, so the user always sees what was guessed.
 */
export function toDraftLines(extraction: Extraction): DraftLine[] {
  return extraction.lines.map((e) => {
    const inferred = new Set<ExtractableField>(e.inferred);

    let modelId = e.modelId;
    let provider = e.provider;
    // The model may answer "provider/id". Accept either form, but only ids that exist in the catalog.
    if (modelId && modelId.includes("/") && !getModel(modelId)) {
      const [p, ...rest] = modelId.split("/");
      const id = rest.join("/");
      if (getModel(id, p as ProviderId)) {
        provider = p as ProviderId;
        modelId = id;
      }
    }
    let model = modelId ? getModel(modelId, provider ?? undefined) : undefined;
    if (!model && modelId) model = MODELS.find((m) => m.id === modelId);
    if (!model) {
      const p = provider ?? DEFAULTS.provider;
      model = modelsFor(p)[0];
      inferred.add("modelId");
      inferred.add("provider");
    } else if (!provider || provider !== model.provider) {
      inferred.add("provider");
    }

    const pick = <K extends ExtractableField, V>(field: K, value: V | null, fallback: V): V => {
      if (value === null || value === undefined) {
        inferred.add(field);
        return fallback;
      }
      return value;
    };

    return {
      id: newLineId(),
      label: e.label,
      provider: model.provider,
      modelId: model.id,
      requestsPerMonth: pick("requestsPerMonth", e.requestsPerMonth, DEFAULTS.requestsPerMonth),
      avgInputTokens: pick("avgInputTokens", e.avgInputTokens, DEFAULTS.avgInputTokens),
      avgOutputTokens: pick("avgOutputTokens", e.avgOutputTokens, DEFAULTS.avgOutputTokens),
      taskType: pick("taskType", e.taskType, DEFAULTS.taskType),
      quality: pick("quality", e.quality, DEFAULTS.quality),
      prefixShare: pick("prefixShare", e.prefixShare, DEFAULTS.prefixShare),
      batchShare: pick("batchShare", e.batchShare, DEFAULTS.batchShare),
      inferred: Array.from(inferred),
    };
  });
}
