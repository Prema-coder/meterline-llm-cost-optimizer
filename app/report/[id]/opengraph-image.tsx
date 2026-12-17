import { ImageResponse } from "next/og";
import { getPublicReport } from "@/lib/database/reports";
import { usd } from "@/lib/format";

export const runtime = "nodejs";
export const alt = "Billtrim LLM cost audit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: { id: string } }) {
  const data = await getPublicReport(params.id);
  const t = data?.report.totals;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#E6EAEE", color: "#0E1B2A", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 36, fontWeight: 700 }}>Billtrim</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, color: "#566574" }}>{t ? `Spending ${usd(t.current)}/mo, should be ${usd(t.optimized)}/mo` : "LLM cost audit"}</div>
          <div style={{ fontSize: 132, fontWeight: 800, color: "#1F4FFF", lineHeight: 1.05 }}>{t ? `${usd(t.annualSavings)}/yr` : "Report"}</div>
          <div style={{ fontSize: 40, fontWeight: 600 }}>{t ? "in LLM savings found" : "not found"}</div>
        </div>
        <div style={{ fontSize: 26, color: "#566574" }}>Free audit by Meterline. Prices from official provider pages.</div>
      </div>
    ),
    size,
  );
}
