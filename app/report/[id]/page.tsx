import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResultsDashboard } from "@/components/results/ResultsDashboard";
import { getPublicReport } from "@/lib/database/reports";
import { usd } from "@/lib/format";

export const dynamic = "force-dynamic";
type Params = { params: { id: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const data = await getPublicReport(params.id);
  if (!data) return { title: "Report not found | Billtrim" };
  const t = data.report.totals;
  const title = `${usd(t.annualSavings)}/year in LLM savings found | Billtrim`;
  const description = `Current ${usd(t.current)}/month, optimized ${usd(t.optimized)}/month. Itemized audit with prices checked ${data.report.pricingVersion}.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "article", url: `/report/${params.id}` },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: false },
  };
}

export default async function ReportPage({ params }: Params) {
  const data = await getPublicReport(params.id);
  if (!data) notFound();
  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold tracking-tight">Billtrim</Link>
        <Link href="/optimizer" className="btn">Audit your own workload</Link>
      </header>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">LLM cost audit</h1>
      <ResultsDashboard report={data.report} lines={data.lines} readOnly />
    </main>
  );
}
