
import { describe, expect, it } from "vitest";
import { buildReport, stack, isPriced } from "@/lib/calculations/engine";
import { DEFAULT_ASSUMPTIONS } from "@/lib/calculations/assumptions";
import { MODELS, getModel } from "@/lib/pricing/models";
import { SAMPLE_LINES } from "@/lib/sample";
import type { LineResultOk, ModelPricing, WorkloadLine } from "@/types";

const base: WorkloadLine = {
  id: "t",
  provider: "anthropic",
  modelId: "claude-sonnet-5-5",
  requestsPerMonth: 1000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  taskType: "chat",
  quality: "good_enough",
  prefixShare: 0,
  batchShare: 0,
};

const ok = (r: ReturnType<typeof buildReport>, i = 0) =>
  r.lines[i] as LineResultOk;

describe("cost engine", () => {
  it("computes current monthly cost from list prices (hand-checked)", () => {
    // 1000 req * (1000 in * $2/M + 500 out * $10/M) = $7.00
    const r = ok(buildReport([base]));
    expect(r.costs.current).toBeCloseTo(7.0, 10);
  });

  it("never recommends a non-frontier model when the user says 'must stay frontier'", () => {
    const line: WorkloadLine = {
      ...base,
      provider: "anthropic",
      modelId: "claude-fable-5-2",
      quality: "frontier",
      requestsPerMonth: 50_000,
    };

    const r = ok(buildReport([line]));

    expect(getModel(r.recommendedModel.id)?.frontier).toBe(true);
    expect(
      r.alternatives.every((a) => getModel(a.modelId)?.frontier)
    ).toBe(true);
    expect(r.routing.share).toBe(0);
  });

  it("lever savings telescope exactly and never double-count", () => {
    const report = buildReport(SAMPLE_LINES);

    for (const l of report.lines as LineResultOk[]) {
      const sum = Object.values(l.steps).reduce((a, b) => a + b, 0);

      expect(sum).toBeCloseTo(
        l.costs.current - l.costs.optimized,
        8
      );

      for (const v of Object.values(l.steps)) {
        expect(v).toBeGreaterThanOrEqual(-1e-9);
      }

      expect(l.costs.afterBatch).toBeLessThanOrEqual(
        l.costs.afterCaching + 1e-9
      );
    }

    const t = report.totals;

    expect(
      Object.values(t.byLever).reduce((a, b) => a + b, 0)
    ).toBeCloseTo(t.current - t.optimized, 1);
  });

  it("applies caching to the recommended model, not the model being replaced", () => {
    const line: WorkloadLine = {
      ...base,
      modelId: "claude-fable-5-2",
      taskType: "classification",
      quality: "cheapest",
      requestsPerMonth: 100_000,
      avgInputTokens: 3000,
      prefixShare: 0.8,
    };

    const r = ok(buildReport([line]));

    expect(r.recommendedModel.id).not.toBe("claude-fable-5-2");

    const fable = getModel("claude-fable-5-2") as ModelPricing & {
      inputPerM: number;
      outputPerM: number;
    };

    const naive = stack(fable, line, DEFAULT_ASSUMPTIONS);

    const rec = getModel(r.recommendedModel.id) as ModelPricing & {
      inputPerM: number;
      outputPerM: number;
    };

    const real = stack(rec, line, DEFAULT_ASSUMPTIONS);

    expect(r.steps.caching).toBeCloseTo(real.list - real.cached, 8);
    expect(r.steps.caching).toBeLessThan(naive.list - naive.cached);
  });

  it("prices batch traffic at the provider's batch rate", () => {
    const sonnet = getModel("claude-sonnet-5-5") as ModelPricing & {
      inputPerM: number;
      outputPerM: number;
    };

    const s = stack(
      sonnet,
      { ...base, requestsPerMonth: 10_000, batchShare: 1 },
      DEFAULT_ASSUMPTIONS
    );

    expect(s.batched).toBeCloseTo(s.list * 0.5, 8);
  });

  it("applies exactly the stated 20% committed-capacity discount to the remaining spend", () => {
    const r = ok(buildReport(SAMPLE_LINES.slice(0, 1)));

    expect(r.steps.committed).toBeCloseTo(
      0.2 * r.costs.afterRouting,
      8
    );
  });

  it("handles zero requests without NaN", () => {
    const report = buildReport([{ ...base, requestsPerMonth: 0 }]);

    expect(report.totals.current).toBe(0);
    expect(report.verdict).toBe("empty");
    expect(Number.isNaN(report.totals.savingsPct)).toBe(false);
  });

  it("stays finite on very large workloads", () => {
    const report = buildReport([
      {
        ...base,
        requestsPerMonth: 5_000_000_000,
        avgInputTokens: 2_000_000,
        avgOutputTokens: 200_000,
        modelId: "claude-fable-5-2",
      },
    ]);

    expect(Number.isFinite(report.totals.current)).toBe(true);
    expect(Number.isFinite(report.totals.annualSavings)).toBe(true);
    expect(report.totals.optimized).toBeLessThanOrEqual(
      report.totals.current
    );
  });

  it("excludes a line whose current model has no verified price", () => {
    const catalog: ModelPricing[] = [
      ...MODELS.filter((m) => m.id !== "claude-sonnet-5-5"),
      {
        ...(getModel("claude-sonnet-5-5") as ModelPricing),
        inputPerM: null,
      },
    ];

    const report = buildReport([base], DEFAULT_ASSUMPTIONS, catalog);

    expect(report.lines[0].status).toBe("unpriced");
    expect(report.totals.current).toBe(0);
  });

  it("rejects invalid numbers instead of producing garbage", () => {
    const report = buildReport([{ ...base, avgInputTokens: -5 }]);

    expect(report.lines[0].status).toBe("invalid");
  });

  it("is honest when there is little to save, and surfaces Meterline when there is a lot", () => {
    const cheap = buildReport([
      {
        ...base,
        provider: "groq",
        modelId: "openai/gpt-oss-20b",
        taskType: "classification",
        quality: "cheapest",
      },
    ]);

    // Confirm the current model is present and priced before checking the verdict.
    expect(cheap.lines[0].status).toBe("ok");
    expect(cheap.totals.current).toBeGreaterThan(0);
    expect(cheap.verdict).toBe("low");

    expect(buildReport(SAMPLE_LINES).verdict).toBe("meterline");
  });

  it("is deterministic and only prices models that have complete prices", () => {
    expect(buildReport(SAMPLE_LINES)).toEqual(buildReport(SAMPLE_LINES));
    expect(MODELS.filter((m) => !isPriced(m))).toHaveLength(0);
  });

  it("reports a savings range that brackets the expected value", () => {
    const { range } = buildReport(SAMPLE_LINES);

    expect(range.low).toBeLessThanOrEqual(range.expected);
    expect(range.high).toBeGreaterThanOrEqual(range.expected);
  });
});
