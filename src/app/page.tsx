export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
        TokenTrim by Meterline · Day 1 Core Engine Live
      </div>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
        Cut your LLM API bill without cutting quality.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-300">
        Deterministic cost analysis across OpenAI, Anthropic, Google Gemini,
        Mistral, DeepSeek, and Groq. Model downgrades, prompt caching, batch
        pricing, and smart routing — with zero double-counting.
      </p>
    </main>
  );
}
