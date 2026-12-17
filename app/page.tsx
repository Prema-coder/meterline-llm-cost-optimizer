import Link from "next/link";
import { Receipt } from "@/components/results/Receipt";
import { sampleReport } from "@/lib/sample";

const LEVERS = [
  ["Cheaper model", "The cheapest model whose capability tier meets your quality bar for that task."],
  ["Prompt caching", "Priced with each provider's real cache rates, scaled by how often your prefix is actually reused."],
  ["Batch pricing", "Only the share of traffic that can wait 24 hours moves to batch rates."],
  ["Routing", "Easy requests go to a small model, the rest stay. The split is stated and adjustable."],
  ["Committed capacity", "Meterline's assumed 20% discount, shown last and separately so you can ignore it."],
];

const FAQ = [
  ["Is my data stored?", "Your inputs stay in your browser until you create a public link or save the report. Then we store workload numbers (models, volumes, token counts) and, if you give it, your email. We never store prompts."],
  ["How accurate is this?", "Prices come from each provider's official page and carry the date they were checked. Savings depend on assumptions (cache hit rate, routing split) that you can change. Treat quality tiers as a starting hypothesis and test on your own data."],
  ["Does AI do the math?", "No. AI only turns your description into form fields, which you review. All costs come from deterministic code."],
  ["What if AI intake is down?", "The form works without it. The tool falls back to manual entry with a clear message."],
  ["Why is it free?", "Billtrim is a lead tool for Meterline, which sells committed API capacity. Teams with big, inefficient workloads are who Meterline helps."],
];

export default function Home() {
  const report = sampleReport();
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <span className="text-lg font-bold tracking-tight">Billtrim</span>
        <nav aria-label="Primary" className="flex items-center gap-5 text-sm">
          <a href="#levers" className="hidden hover:underline sm:inline">What we check</a>
          <a href="#faq" className="hidden hover:underline sm:inline">FAQ</a>
          <Link href="/optimizer" className="btn">Audit my workload</Link>
        </nav>
      </header>
      <main id="main">
        <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-8 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="text-5xl font-bold leading-[1.05] tracking-tight">See what your LLM bill should cost.</h1>
            <p className="mt-5 max-w-md text-lg text-mute">Describe your workload, get an itemized audit: cheaper models, caching, batch and routing savings, priced from official provider rates.</p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link href="/optimizer" className="btn">Audit my workload</Link>
              <span className="text-sm text-mute">Free. No login. Results in a minute.</span>
            </div>
          </div>
          <div>
            <Receipt report={report} title="Sample: support bot plus nightly tagging" />
            <p className="mt-3 text-center text-xs text-mute">Live output of the same engine you will use, on the example workload from our brief.</p>
          </div>
        </section>

        <section className="bg-paper py-14" aria-labelledby="how">
          <div className="mx-auto max-w-6xl px-4">
            <h2 id="how" className="text-2xl font-bold">How it works</h2>
            <ol className="mt-6 grid gap-6 md:grid-cols-3">
              <li><p className="font-semibold">1. Describe it</p><p className="mt-1 text-sm text-mute">Type a sentence or fill the form: models, requests, token counts, task, quality bar.</p></li>
              <li><p className="font-semibold">2. Review it</p><p className="mt-1 text-sm text-mute">AI intake shows what it extracted and flags every guessed value for you to edit.</p></li>
              <li><p className="font-semibold">3. Get the itemized bill</p><p className="mt-1 text-sm text-mute">See today&apos;s spend, what each lever saves, and top three alternatives per line. Share it by link.</p></li>
            </ol>
          </div>
        </section>

        <section id="levers" className="mx-auto max-w-6xl px-4 py-14" aria-labelledby="levers-title">
          <h2 id="levers-title" className="text-2xl font-bold">Five places the money leaks</h2>
          <dl className="mt-6 divide-y divide-rule border-y border-rule">
            {LEVERS.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr]"><dt className="font-semibold">{k}</dt><dd className="text-sm text-mute">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-mute">Applied in that order, each on what the last one left, so no saving is counted twice.</p>
        </section>

        <section id="faq" className="bg-paper py-14" aria-labelledby="faq-title">
          <div className="mx-auto max-w-3xl px-4">
            <h2 id="faq-title" className="text-2xl font-bold">Questions</h2>
            <div className="mt-6 divide-y divide-rule border-y border-rule">
              {FAQ.map(([q, a]) => (
                <details key={q} className="py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-sm text-mute">{a}</p></details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto max-w-6xl px-4 py-10 text-xs text-mute">
        Billtrim is a free tool by Meterline. Meterline is a fictional company created for a hiring assignment. Prices checked 2026-12-16.
      </footer>
    </>
  );
}
