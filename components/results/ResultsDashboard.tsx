"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Receipt } from "@/components/results/Receipt";
import { usd, pct, compact } from "@/lib/format";
import { PROVIDER_LABELS } from "@/lib/pricing/models";
import type { LineResultOk, Report, WorkloadLine } from "@/types";

function waterfall(report: Report) {
  const t = report.totals;
  const l = t.byLever;
  const afterDowngrade = t.current - l.downgrade;
  const afterCaching = afterDowngrade - l.caching;
  const afterBatch = afterCaching - l.batch;
  const afterRouting = afterBatch - l.routing;

  return [
    { name: "Today", base: 0, value: t.current, kind: "total" },
    { name: "Model", base: afterDowngrade, value: l.downgrade, kind: "save" },
    { name: "Caching", base: afterCaching, value: l.caching, kind: "save" },
    { name: "Batch", base: afterBatch, value: l.batch, kind: "save" },
    { name: "Routing", base: afterRouting, value: l.routing, kind: "save" },
    { name: "Committed", base: t.optimized, value: l.committed, kind: "save" },
    { name: "Should be", base: 0, value: t.optimized, kind: "total" },
  ];
}

function VerdictBanner({ report }: { report: Report }) {
  const t = report.totals;

  if (report.verdict === "meterline") {
    return (
      <section
        className="rounded-lg border-2 border-save bg-white p-5"
        aria-label="Capture more savings with Meterline"
      >
        <h3 className="text-lg font-semibold">
          {usd(t.monthlySavings)}/month is worth a call
        </h3>

        <p className="mt-1 text-sm text-mute">
          Meterline sells committed API capacity at a discount and routes each
          request to the cheapest model that can handle it. Teams at your volume
          usually capture more of this with a gateway than by editing code.
          The 20% committed-capacity line above is an assumption, not a quote.
        </p>

        <a
          className="btn mt-3"
          href="mailto:reedweiwei390@gmail.com?subject=Billtrim%20report"
        >
          Book a 20-minute call
        </a>
      </section>
    );
  }

  if (
    report.verdict === "low" ||
    report.verdict === "efficient" ||
    report.verdict === "empty"
  ) {
    return (
      <section
        className="rounded-lg border border-rule bg-white p-5"
        aria-label="Honest result"
      >
        <h3 className="text-lg font-semibold">
          {report.verdict === "empty"
            ? "No traffic to audit yet"
            : "Your setup is already efficient"}
        </h3>

        <p className="mt-1 text-sm text-mute">
          {report.verdict === "empty"
            ? "Enter your monthly requests to see an audit."
            : `We found ${usd(t.monthlySavings)}/month. That is too small to be worth a migration, and we will not invent savings. Prices change often: sign up below and we will tell you when they drop for your stack.`}
        </p>
      </section>
    );
  }

  return null;
}

function LineCard({
  line,
  result,
  source,
}: {
  line?: WorkloadLine;
  result: LineResultOk;
  source: string;
}) {
  return (
    <article className="rounded-lg border border-rule bg-white p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-semibold">
          {result.currentModel.name}
          {line ? (
            <span className="ml-2 text-xs font-normal text-mute">
              {line.taskType}, {compact(line.requestsPerMonth)} requests/mo
            </span>
          ) : null}
        </h4>

        <p className="num text-sm">
          <span className="text-waste line-through">
            {usd(result.costs.current)}
          </span>
          <span className="mx-2 text-mute">to</span>
          <span className="font-semibold">
            {usd(result.costs.optimized)}
          </span>
        </p>
      </header>

      <p className="mt-2 text-sm">
        <span className="font-semibold">
          Move to {result.recommendedModel.name}.
        </span>{" "}
        {result.reason}
        {!result.recommendedModel.verified ? (
          <span className="ml-1 text-waste">Price unverified.</span>
        ) : null}
      </p>

      <p className="mt-2 text-xs text-mute">
        Saves {usd(result.costs.current - result.costs.optimized)}/month on this
        line. Source: {source}
      </p>

      {result.alternatives.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-xs">
            <caption className="sr-only">
              Top three alternative models
            </caption>

            <thead className="text-mute">
              <tr>
                <th className="py-1 pr-3 font-medium">Alternative</th>
                <th className="pr-3 font-medium">Tier</th>
                <th className="pr-3 font-medium">Optimized/mo</th>
                <th className="font-medium">Trade-off</th>
              </tr>
            </thead>

            <tbody>
              {result.alternatives.map((a) => (
                <tr
                  key={a.modelId}
                  className="border-t border-rule align-top"
                >
                  <td className="py-2 pr-3 font-medium">
                    {a.name}
                    <div className="font-normal text-mute">
                      {PROVIDER_LABELS[a.provider]}
                    </div>
                  </td>
                  <td className="pr-3">{a.tierLabel}</td>
                  <td className="num pr-3">{usd(a.optimizedMonthly)}</td>
                  <td className="text-mute">{a.tradeoff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}

export function ResultsDashboard({
  report,
  lines,
  readOnly = false,
}: {
  report: Report;
  lines: WorkloadLine[];
  readOnly?: boolean;
}) {
  const t = report.totals;
  const data = waterfall(report);
  const a = report.assumptions;

  return (
    <div className="space-y-8">
      <div className="grid gap-8 md:grid-cols-[minmax(0,26rem)_1fr] md:items-start">
        <Receipt report={report} />

        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-white p-4">
              <dt className="text-mute">Current monthly spend</dt>
              <dd className="num text-2xl font-semibold">
                {usd(t.current)}
              </dd>
            </div>

            <div className="rounded-lg bg-white p-4">
              <dt className="text-mute">Optimized monthly spend</dt>
              <dd className="num text-2xl font-semibold">
                {usd(t.optimized)}
              </dd>
            </div>

            <div className="rounded-lg bg-white p-4">
              <dt className="text-mute">Monthly savings</dt>
              <dd className="num text-2xl font-semibold text-save">
                {usd(t.monthlySavings)}
              </dd>
            </div>

            <div className="rounded-lg bg-white p-4">
              <dt className="text-mute">Savings</dt>
              <dd className="num text-2xl font-semibold text-save">
                {pct(t.savingsPct)}
              </dd>
            </div>
          </dl>

          <p className="rounded-lg bg-white p-4 text-sm">
            <span className="font-semibold">Range: </span>
            <span className="num">
              {usd(report.range.low)} to {usd(report.range.high)}
            </span>{" "}
            per month, from pessimistic to optimistic cache-hit and routing
            assumptions. Expected:{" "}
            <span className="num">{usd(report.range.expected)}</span>.
          </p>
        </div>
      </div>

      <VerdictBanner report={report} />

      <section
        aria-labelledby="levers"
        className="rounded-lg bg-white p-5"
      >
        <h3 id="levers" className="font-semibold">
          Where the savings come from
        </h3>

        <p className="text-xs text-mute">
          Levers are applied in this order, each on what the previous one left,
          so nothing is counted twice.
        </p>

        <div className="mt-3 h-64 w-full" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />

              <YAxis
                tickFormatter={(v: number) => `$${compact(v)}`}
                tick={{ fontSize: 12 }}
                width={56}
              />

              <Tooltip
                formatter={(v: number, n: string) =>
                  n === "value" ? usd(v) : ""
                }
                cursor={{ fill: "#E6EAEE" }}
              />

              <Bar
                dataKey="base"
                stackId="w"
                fill="transparent"
                isAnimationActive={false}
              />

              <Bar
                dataKey="value"
                stackId="w"
                isAnimationActive={false}
              >
                {data.map((d) => (
                  <Cell
                    key={d.name}
                    fill={d.kind === "total" ? "#0E1B2A" : "#1F4FFF"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <table className="sr-only">
          <caption>Savings by lever</caption>
          <tbody>
            {data.map((d) => (
              <tr key={d.name}>
                <th>{d.name}</th>
                <td>{usd(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="perline" className="space-y-4">
        <h3 id="perline" className="font-semibold">
          Line by line
        </h3>

        {report.lines.map((r, i) =>
          r.status === "ok" ? (
            <LineCard
              key={r.lineId}
              result={r}
              line={lines[i]}
              source={`prices checked ${report.pricingVersion}`}
            />
          ) : (
            <p
              key={r.lineId}
              className="rounded-lg border border-waste bg-white p-4 text-sm text-waste"
              role="alert"
            >
              {r.message}
            </p>
          ),
        )}
      </section>

      <details className="rounded-lg bg-white p-5 text-sm">
        <summary className="cursor-pointer font-semibold">
          Assumption ledger
        </summary>

        <ul className="mt-3 list-disc space-y-1 pl-5 text-mute">
          <li>
            Caching hit rate on the repeated prefix: up to{" "}
            {pct(a.cacheHitMax)}, scaled down linearly below{" "}
            {a.cacheWarmRequestsPerMonth.toLocaleString("en-US")} requests/month
            (provider caches expire within minutes). Prefixes under{" "}
            {a.minPrefixTokens.toLocaleString("en-US")} tokens are not cached.
          </li>

          <li>
            Routing: chat 40%, RAG 30%, code 20%, agentic 15% of requests go to
            a smaller model, never above 80% and never for &ldquo;must stay
            frontier&rdquo;. Multiplier now {a.routingMultiplier}x.
          </li>

          <li>
            Committed capacity: flat {pct(a.committedDiscount)} off the spend
            left after every other lever. This is an assumption about Meterline
            pricing, not a quote.
          </li>

          <li>
            List prices from each provider&apos;s official page, checked{" "}
            {report.pricingVersion}. Short-context rates; DeepSeek list is the
            peak-hours rate and its off-peak rate stands in for batch.
          </li>

          <li>
            Quality tiers are judgement calls backed by provider documentation,
            listed in MODEL_TIERS.md. Test a cheaper model on your own data
            before switching.
          </li>

          {readOnly ? null : (
            <li>Your inputs stay in your browser until you save or share a report.</li>
          )}
        </ul>
      </details>
    </div>
  );
}