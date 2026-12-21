"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";

const SLIDES = [
  {
    step: "Step 1 of 4",
    title: "Cold Arrival, Plain-English AI Intake & Multi-Line Workload Builder",
    caption:
      "Visitors arrive with zero login wall. They can describe their stack in plain English (validated by Zod with amber 'Inferred' badges) or edit multi-line workloads across 6 providers (18 models) with automatic localStorage persistence.",
    image: "/screenshots/01-hero-workload-builder.png",
    durationMs: 5000,
  },
  {
    step: "Step 2 of 4",
    title: "Deterministic Sequential 5-Lever Cost Engine (Zero Double-Counting)",
    caption:
      "Every dollar is computed strictly in deterministic TypeScript: Model Downgrade -> Prompt Caching (on the recommended model) -> 24h Batch Pricing -> Smart Routing (non-batch share only) -> Meterline 20% committed discount. High-savings stacks (> $1,000/mo) surface Meterline; lean stacks (< $50/mo) get honest feedback.",
    image: "/screenshots/02-results-lever-breakdown.png",
    durationMs: 5500,
  },
  {
    step: "Step 3 of 4",
    title: "Privacy-Safe Public Shareable Report (/r/[id])",
    caption:
      "Saving a report recomputes totals server-side (preventing client tampering), persists leads in Supabase Postgres (or falls back to zero-PII deflate-compressed stateless s1_ slugs across cold serverless instances), and strips email and company names from public /r/[id] views.",
    image: "/screenshots/03-public-shareable-report.png",
    durationMs: 5000,
  },
  {
    step: "Step 4 of 4",
    title: "Dynamic Edge-Rendered 1200x630 Open Graph Preview Card (/api/og)",
    caption:
      "Every shared /r/[id] URL generates a dynamic PNG social preview card on Vercel Edge displaying exact annual savings and monthly spend reduction for Slack, X/Twitter, and Hacker News.",
    image: "/screenshots/04-dynamic-og-card.png",
    durationMs: 4500,
  },
];

export default function DemoWalkthroughPage() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, SLIDES[index].durationMs);
    return () => clearTimeout(id);
  }, [index, playing]);

  const current = SLIDES[index];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Live Calculator
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            TokenTrim End-to-End Product Walkthrough
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Interactive 20-second guided demo across all 6 MVP features.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
          >
            {playing ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" /> Play
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Restart
          </button>
        </div>
      </div>

      {/* Step Indicator Pills */}
      <div className="mb-4 grid grid-cols-4 gap-2">
        {SLIDES.map((s, i) => (
          <button
            key={s.step}
            type="button"
            onClick={() => {
              setIndex(i);
              setPlaying(false);
            }}
            className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
              i === index
                ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700"
            }`}
          >
            <div className="font-bold">{s.step}</div>
            <div className="mt-0.5 truncate">{s.title}</div>
          </button>
        ))}
      </div>

      {/* Main Walkthrough Stage */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="border-b border-slate-800 bg-slate-900/80 px-5 py-4">
          <div className="inline-flex rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-bold text-indigo-300">
            {current.step}
          </div>
          <h2 className="mt-1.5 text-lg font-bold text-white">{current.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{current.caption}</p>
        </div>

        <div className="flex items-center justify-center bg-slate-950 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.image}
            alt={current.title}
            className="max-h-[540px] w-auto rounded-lg border border-slate-800 object-contain shadow-lg"
          />
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900/60 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
              setPlaying(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Previous
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-300"
          >
            Try TokenTrim Live <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => {
              setIndex((prev) => (prev + 1) % SLIDES.length);
              setPlaying(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            Next <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  );
}
