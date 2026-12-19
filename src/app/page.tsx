import TokenTrimApp from "@/components/TokenTrimApp";
import LandingSections from "@/components/LandingSections";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
          TokenTrim by Meterline · Free LLM Cost Optimizer (No Login Required)
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Cut your LLM API bill without cutting quality.
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-300 sm:text-lg">
          Find exact, zero-double-counting savings across 6 LLM providers—from model downgrades,
          prompt caching, batch pricing, and smart routing—in 60 seconds.
        </p>
      </header>

      <TokenTrimApp />

      <LandingSections />

      <footer className="mt-16 border-t border-slate-800/80 pt-6 text-center text-xs text-slate-400">
        TokenTrim by Meterline · All pricing verified against official provider docs (Dec 2026).
        Deterministic cost math — zero black-box estimates.
      </footer>
    </main>
  );
}
