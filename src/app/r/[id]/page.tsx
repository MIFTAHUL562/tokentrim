import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ResultsDashboard from "@/components/ResultsDashboard";
import { getPublicReportById } from "@/lib/reportStore";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const record = await getPublicReportById(id);

  if (!record) {
    return {
      title: "Report Not Found — TokenTrim by Meterline",
    };
  }

  const { report } = record;
  const annual = Math.round(report.totalAnnualSavings).toLocaleString("en-US");
  const pct = Math.round(report.savingsPercent);
  const ogParams = new URLSearchParams({
    current: String(Math.round(report.currentMonthlySpend)),
    optimized: String(Math.round(report.optimizedMonthlySpend)),
    annual: String(Math.round(report.totalAnnualSavings)),
    pct: String(pct),
  });
  const ogImageUrl = `/api/og?${ogParams.toString()}`;

  return {
    title: `Save $${annual}/yr (${pct}% off) — TokenTrim LLM Cost Report`,
    description: `Deterministic LLM API cost breakdown across ${record.workloads.length} workload(s): reduce monthly spend from $${Math.round(report.currentMonthlySpend).toLocaleString("en-US")} to $${Math.round(report.optimizedMonthlySpend).toLocaleString("en-US")}.`,
    openGraph: {
      title: `Save $${annual}/yr (${pct}% off) on LLM APIs — TokenTrim`,
      description: `Verified deterministic savings across model downgrade, prompt caching, batch pricing, smart routing, and Meterline committed capacity.`,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: "TokenTrim Savings Summary" }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Save $${annual}/yr (${pct}% off) on LLM APIs — TokenTrim`,
      description: `Cut monthly LLM spend from $${Math.round(report.currentMonthlySpend)} to $${Math.round(report.optimizedMonthlySpend)}.`,
      images: [ogImageUrl],
    },
  };
}

export default async function PublicReportPage({ params }: PageProps) {
  const { id } = await params;
  const record = await getPublicReportById(id);

  if (!record) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            Shared Public Report · Privacy-Safe (Email &amp; Company Stripped)
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
            TokenTrim LLM Cost Optimization Report
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Report ID:{" "}
            <code>
              {record.id.length > 18 ? `${record.id.slice(0, 16)}…` : record.id}
            </code>{" "}
            · Generated{" "}
            {new Date(record.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>

        <Link
          href="/"
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          Run Your Own Stack →
        </Link>
      </div>

      <ResultsDashboard report={record.report} isPublicView />
    </main>
  );
}
