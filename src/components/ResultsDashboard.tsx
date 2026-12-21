"use client";

import React from "react";
import { ArrowRight, CheckCircle2, Info, Sparkles, TrendingDown, ShieldCheck } from "lucide-react";
import type { CostOptimizationReport, WorkloadLine } from "@/lib/types";
import SaveReportForm from "./SaveReportForm";

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

interface ResultsDashboardProps {
  report: CostOptimizationReport;
  workloads?: WorkloadLine[];
  isPublicView?: boolean;
}

export default function ResultsDashboard({
  report,
  workloads,
  isPublicView = false,
}: ResultsDashboardProps) {
  const leverItems = [
    {
      key: "modelDowngrade",
      label: "1. Model Downgrade",
      amount: report.aggregateLevers.modelDowngrade,
      color: "bg-indigo-500",
    },
    {
      key: "promptCaching",
      label: "2. Prompt Caching",
      amount: report.aggregateLevers.promptCaching,
      color: "bg-cyan-500",
    },
    {
      key: "batchPricing",
      label: "3. Batch Pricing (24h)",
      amount: report.aggregateLevers.batchPricing,
      color: "bg-emerald-500",
    },
    {
      key: "smartRouting",
      label: "4. Smart Routing",
      amount: report.aggregateLevers.smartRouting,
      color: "bg-amber-500",
    },
    {
      key: "committedCapacity",
      label: "5. Meterline Committed (20%)",
      amount: report.aggregateLevers.committedCapacity,
      color: "bg-fuchsia-500",
    },
  ];

  const maxLever = Math.max(1, ...leverItems.map((l) => l.amount));

  return (
    <section aria-label="Optimization Results" className="space-y-6">
      {/* Headline Savings KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Current Monthly Spend
          </div>
          <div className="mt-2 text-3xl font-extrabold text-white">
            {formatUsd(report.currentMonthlySpend)}
            <span className="text-sm font-normal text-slate-400"> /mo</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Baseline published list pricing
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-500/40 bg-indigo-950/30 p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-indigo-300">
            Optimized Monthly Spend
          </div>
          <div className="mt-2 text-3xl font-extrabold text-indigo-200">
            {formatUsd(report.optimizedMonthlySpend)}
            <span className="text-sm font-normal text-indigo-300/70"> /mo</span>
          </div>
          <p className="mt-1 text-xs text-indigo-300/80">
            After sequential levers + Meterline 20%
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-emerald-300">
              Projected Annual Savings
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300">
              <TrendingDown className="h-3 w-3" aria-hidden="true" />
              {report.savingsPercent.toFixed(0)}% off
            </span>
          </div>
          <div className="mt-2 text-3xl font-extrabold text-emerald-300">
            {formatUsd(report.totalAnnualSavings)}
            <span className="text-sm font-normal text-emerald-300/70"> /yr</span>
          </div>
          <p className="mt-1 text-xs text-emerald-200/80">
            {formatUsd(report.totalMonthlySavings)} saved every month
          </p>
        </div>
      </div>

      {/* Conditional CTA Banner */}
      {report.ctaTier === "high_savings" && (
        <div className="rounded-2xl border border-emerald-400/50 bg-gradient-to-r from-emerald-950/80 via-slate-900 to-indigo-950/80 p-6 shadow-xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                High-Impact Savings (&gt; $1,000/mo)
              </div>
              <h3 className="mt-2 text-xl font-bold text-white">
                You&apos;re leaving {formatUsd(report.totalAnnualSavings)}/year on the table.
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-slate-300">
                Meterline&apos;s routing gateway + committed-use capacity locks in these savings with
                zero code rewrites and a flat 20% discount across providers.
              </p>
            </div>
            <a
              href="#save-report"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
            >
              Book a 15-Min Meterline Call
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {report.ctaTier === "already_efficient" && (
        <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-bold text-white">
                Your stack is already lean — we won&apos;t invent fake savings.
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Your estimated monthly savings ({formatUsd(report.totalMonthlySavings)}/mo) are
                under $50/month. You&apos;re already close to cost-optimal for your current volume.
                Want a heads-up when OpenAI, Anthropic, or Google drop prices for your stack?
              </p>
              <a
                href="#save-report"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 hover:text-indigo-200"
              >
                Tell me when prices drop for my stack →
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Lever Contribution Chart + Non-Double-Counting Order */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-3">
          <h3 className="text-base font-bold text-white">
            Monthly Savings by Optimization Lever
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Each lever is computed strictly on the remaining bill after prior levers (zero double-counting).
          </p>

          <div className="mt-5 space-y-3.5">
            {leverItems.map((item) => {
              const pct = Math.min(100, (item.amount / maxLever) * 100);
              return (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{item.label}</span>
                    <span className="font-bold text-white">{formatUsd(item.amount)}/mo</span>
                  </div>
                  <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-300`}
                      style={{ width: `${item.amount > 0 ? Math.max(4, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-400" aria-hidden="true" />
            <h3 className="text-base font-bold text-white">How We Prevent Double-Counting</h3>
          </div>
          <ol className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
            {report.leverOrderExplanation.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Per-Line Breakdown & Top 3 Options Comparison */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Per-Workload Breakdown &amp; Top 3 Options</h3>

        {report.lines.map((line) => (
          <div
            key={line.lineId}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h4 className="text-base font-bold text-white">{line.label}</h4>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded-lg bg-slate-800 px-2.5 py-0.5 text-slate-300">
                    {line.currentModel.providerName} · {line.currentModel.name} (
                    {formatUsd(line.currentMonthlyCost)}/mo)
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span className="rounded-lg bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                    {line.recommendedModel.providerName} · {line.recommendedModel.name} (
                    {formatUsd(line.finalOptimizedCost)}/mo)
                  </span>
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-300">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" aria-hidden="true" />
                  <span>{line.reason}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-300">
                  <span className="rounded bg-slate-800/90 px-2 py-0.5">
                    Downgrade: {formatUsd(line.levers.modelDowngrade)}
                  </span>
                  <span className="rounded bg-slate-800/90 px-2 py-0.5">
                    Caching: {formatUsd(line.levers.promptCaching)}
                  </span>
                  <span className="rounded bg-slate-800/90 px-2 py-0.5">
                    Batch: {formatUsd(line.levers.batchPricing)}
                  </span>
                  <span className="rounded bg-slate-800/90 px-2 py-0.5">
                    Routing: {formatUsd(line.levers.smartRouting)}
                  </span>
                  <span className="rounded bg-slate-800/90 px-2 py-0.5 text-fuchsia-300">
                    Meterline 20%: {formatUsd(line.levers.committedCapacity)}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-400">Monthly Savings</div>
                <div className="text-xl font-extrabold text-emerald-400">
                  {formatUsd(line.totalMonthlySavings)}
                </div>
                <div className="text-xs text-emerald-300/80">
                  -{line.savingsPercent.toFixed(0)}%
                </div>
              </div>
            </div>

            {/* Top 3 Model Options Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2 pr-3 font-semibold">Top Option</th>
                    <th className="pb-2 pr-3 font-semibold">Tier</th>
                    <th className="pb-2 pr-3 font-semibold">Base Monthly Cost</th>
                    <th className="pb-2 pr-3 font-semibold">Quality Score</th>
                    <th className="pb-2 font-semibold">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {line.topOptions.map((opt) => (
                    <tr key={opt.modelId} className="text-slate-200">
                      <td className="py-2.5 pr-3 font-semibold text-white">
                        {opt.providerName} · {opt.modelName}
                      </td>
                      <td className="py-2.5 pr-3 capitalize text-slate-300">{opt.tier}</td>
                      <td className="py-2.5 pr-3 font-semibold text-emerald-300">
                        {formatUsd(opt.monthlyCost)}/mo
                      </td>
                      <td className="py-2.5 pr-3">{opt.qualityScore}/100</td>
                      <td className="py-2.5 text-slate-400">{opt.tradeoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Post-Results Lead Capture & Shareable Public URL */}
      {!isPublicView && workloads && (
        <SaveReportForm workloads={workloads} report={report} />
      )}
    </section>
  );
}
