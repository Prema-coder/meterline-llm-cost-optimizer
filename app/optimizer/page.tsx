import type { Metadata } from "next";
import Link from "next/link";
import { OptimizerApp } from "@/components/optimizer/OptimizerApp";

export const metadata: Metadata = { title: "Audit your LLM workload | Billtrim" };

export default function OptimizerPage() {
  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold tracking-tight">Billtrim</Link>
        <p className="text-xs text-mute">No login. Your inputs stay in this browser until you share.</p>
      </header>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Audit your LLM workload</h1>
      <OptimizerApp />
    </main>
  );
}
