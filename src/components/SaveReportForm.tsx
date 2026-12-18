"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink, Mail, Shield } from "lucide-react";
import type { CostOptimizationReport, WorkloadLine } from "@/lib/types";

interface SaveReportFormProps {
  workloads: WorkloadLine[];
  report: CostOptimizationReport;
}

export default function SaveReportForm({ workloads, report }: SaveReportFormProps) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [priceDropAlerts, setPriceDropAlerts] = useState(
    report.ctaTier === "already_efficient"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{
    shareUrl: string;
    emailNote: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const heading =
    report.ctaTier === "high_savings"
      ? "Save Your Report & Request a 15-Min Meterline Call"
      : report.ctaTier === "already_efficient"
        ? "Get Notified When LLM Prices Drop for Your Stack"
        : "Save & Share This Cost Breakdown";

  const buttonText =
    report.ctaTier === "high_savings"
      ? "Save Report & Get Shareable Link"
      : report.ctaTier === "already_efficient"
        ? "Save Stack & Watch Price Drops"
        : "Email Report & Create Shareable Link";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          companyName: companyName.trim() || undefined,
          role: role.trim() || undefined,
          spendBand: spendBand || undefined,
          priceDropAlerts,
          workloads: workloads.map((w) => ({
            label: w.label,
            modelId: w.modelId,
            requestsPerMonth: w.requestsPerMonth,
            avgInputTokens: w.avgInputTokens,
            avgOutputTokens: w.avgOutputTokens,
            taskType: w.taskType,
            qualityRequirement: w.qualityRequirement,
            repeatedPrefixShare: w.repeatedPrefixShare,
            batchableShare: w.batchableShare,
            inferredFields: w.inferredFields ?? [],
          })),
        }),
      });

      const data = (await res.json()) as {
        shareUrl?: string;
        emailNote?: string;
        error?: string;
      };

      if (!res.ok || !data.shareUrl) {
        setError(data.error || "Could not save report. Please check your email and try again.");
        return;
      }

      setSaved({
        shareUrl: data.shareUrl,
        emailNote: data.emailNote || "Report saved! Share your unique link below.",
      });
    } catch {
      setError("Network error saving report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!saved) return;
    try {
      await navigator.clipboard.writeText(saved.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div
      id="save-report"
      className="rounded-2xl border border-indigo-500/40 bg-slate-900 p-6 shadow-xl"
    >
      <div className="flex items-center gap-2">
        <Mail className="h-5 w-5 text-indigo-400" aria-hidden="true" />
        <h3 className="text-lg font-bold text-white">{heading}</h3>
      </div>
      <p className="mt-1 text-sm text-slate-300">
        We&apos;ll email you a permanent link and generate a clean public URL with a rich social preview
        (your email &amp; company name are stripped from the public link).
      </p>

      {saved ? (
        <div className="mt-5 space-y-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4">
          <div className="text-sm font-semibold text-emerald-300">{saved.emailNote}</div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              readOnly
              aria-label="Shareable public report URL"
              value={saved.shareUrl}
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy Link"}
            </button>
            <a
              href={saved.shareUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              Open <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-email" className="block text-xs font-medium text-slate-300">
                Email Address *
              </label>
              <input
                id="lead-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="lead-company" className="block text-xs font-medium text-slate-300">
                Company Name <span className="text-slate-500">(optional)</span>
              </label>
              <input
                id="lead-company"
                type="text"
                maxLength={100}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme AI"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="lead-role" className="block text-xs font-medium text-slate-300">
                Role <span className="text-slate-500">(optional)</span>
              </label>
              <input
                id="lead-role"
                type="text"
                maxLength={80}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="CTO / Staff Engineer / Founder"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="lead-spend" className="block text-xs font-medium text-slate-300">
                Monthly LLM Spend Band <span className="text-slate-500">(optional)</span>
              </label>
              <select
                id="lead-spend"
                value={spendBand}
                onChange={(e) => setSpendBand(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none"
              >
                <option value="">Select spend band...</option>
                <option value="under_500">Under $500 / mo</option>
                <option value="500_2k">$500 – $2,000 / mo</option>
                <option value="2k_10k">$2,000 – $10,000 / mo</option>
                <option value="10k_50k">$10,000 – $50,000 / mo</option>
                <option value="over_50k">Over $50,000 / mo</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={priceDropAlerts}
              onChange={(e) => setPriceDropAlerts(e.target.checked)}
              className="h-4 w-4 rounded accent-indigo-500"
            />
            Notify me when OpenAI, Anthropic, or Google drop prices for my stack
          </label>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Shield className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              No spam. Email &amp; company are never shown on public links.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting ? "Saving..." : buttonText}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
