import { usd } from "@/lib/format";
import type { Report } from "@/types";

const ROWS: { key: keyof Report["totals"]["byLever"]; label: string }[] = [
  { key: "downgrade", label: "Cheaper model, same quality bar" },
  { key: "caching", label: "Prompt caching" },
  { key: "batch", label: "Batch pricing" },
  { key: "routing", label: "Routing easy requests" },
  { key: "committed", label: "Committed capacity (20%)" },
];

/** The itemized bill: what you pay, each leak crossed out, what you should pay. Pure markup, no hooks. */
export function Receipt({ report, title = "Your LLM bill, itemized" }: { report: Report; title?: string }) {
  const t = report.totals;
  return (
    <div className="receipt mx-auto w-full max-w-md px-6 pt-6 text-sm" role="group" aria-label={title}>
      <p className="font-semibold">{title}</p>
      <p className="mb-4 text-xs text-mute">Per month. Prices checked {report.pricingVersion}.</p>
      <div className="flex items-baseline justify-between border-b border-dashed border-rule pb-2">
        <span>Today</span>
        <span className="num text-lg font-semibold"><span className="strike">{usd(t.current)}</span></span>
      </div>
      <ul className="my-2 space-y-1.5">
        {ROWS.map((r) => (
          <li key={r.key} className="flex items-baseline justify-between text-mute">
            <span>{r.label}</span>
            <span className="num text-save">{t.byLever[r.key] > 0.005 ? `\u2212${usd(t.byLever[r.key])}` : "\u2014"}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-baseline justify-between border-t border-dashed border-rule pt-2">
        <span className="font-semibold">Should be</span>
        <span className="num text-lg font-semibold">{usd(t.optimized)}</span>
      </div>
      <div className="mt-4 flex items-center justify-between rounded border-2 border-save px-3 py-2 text-save" aria-label="Annual savings">
        <span className="text-xs font-semibold">Savings per year</span>
        <span className="num text-xl font-bold">{usd(t.annualSavings)}</span>
      </div>
    </div>
  );
}
