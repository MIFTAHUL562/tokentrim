import React from "react";

const FAQS = [
  {
    q: "Is my data stored?",
    a: "No—unless you explicitly click 'Save Report' after viewing your results. Your workload inputs stay strictly in your browser's localStorage. If you choose to save a report, your email and company name are stored privately in our database and stripped from the public shareable /r/[id] URL.",
  },
  {
    q: "How accurate is this?",
    a: "Every per-token, prompt-caching, and 24-hour batch price is sourced directly from official OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq pricing pages (checked Dec 2026). Savings are computed deterministically in strict sequential order so levers are never double-counted. Actual production savings depend on your real cache hit rate and prompt variance.",
  },
  {
    q: "Do you use AI to calculate my cost savings?",
    a: "Never. An LLM is used only as an optional parser to turn your plain-English description into editable workload fields (validated with Zod). All pricing math, model tier matching, and savings breakdowns run in 100% deterministic, unit-tested TypeScript.",
  },
  {
    q: "Why do you assume a 20% Meterline committed-capacity discount?",
    a: "Meterline aggregates committed-use LLM capacity across providers and passes a flat 20% discount on top of your post-optimization bill. We show it as the final, separate lever so you can see both what you save on your own and what Meterline adds on top.",
  },
  {
    q: "What happens if my stack is already cost-efficient?",
    a: "We tell you honestly. If your estimated monthly savings are under $50/month, TokenTrim will not invent fake savings—instead, you can opt in to price-drop alerts for the models you already run.",
  },
];

export default function LandingSections() {
  return (
    <div className="mt-16 space-y-12">
      {/* Social Proof Block (clearly labeled as illustrative / mocked) */}
      <section
        aria-label="Illustrative Customer Benchmarks"
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-white">
            Built for Engineering Teams Watching Their LLM Bill
          </h2>
          <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
            Illustrative Scenarios (Mocked Social Proof)
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <figure className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <blockquote className="text-sm text-slate-200">
              &ldquo;We were sending 180k nightly classification jobs to Claude Opus. Switching to
              Gemini 2.5 Flash + batch cut that single pipeline by 94% in one afternoon.&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-xs text-slate-400">
              — Head of Engineering, Series A SaaS <span className="text-slate-500">(Mocked)</span>
            </figcaption>
          </figure>

          <figure className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <blockquote className="text-sm text-slate-200">
              &ldquo;Most calculators double-count caching on top of the old model. TokenTrim was
              the first breakdown our CFO and Staff Engineers actually trusted.&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-xs text-slate-400">
              — Co-Founder &amp; CTO, B2B AI Tool <span className="text-slate-500">(Mocked)</span>
            </figcaption>
          </figure>

          <figure className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <blockquote className="text-sm text-slate-200">
              &ldquo;Turning on prompt caching for our 4,000-token system prompt alone saved
              $1,400/month without touching model quality.&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-xs text-slate-400">
              — Staff ML Engineer, Support Automation <span className="text-slate-500">(Mocked)</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 5-Question Accessible FAQ */}
      <section aria-label="Frequently Asked Questions" className="space-y-3">
        <h2 className="text-xl font-bold text-white">Frequently Asked Questions</h2>
        <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/70">
          {FAQS.map((item) => (
            <details key={item.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
                <span>{item.q}</span>
                <span
                  aria-hidden="true"
                  className="text-slate-400 transition group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
