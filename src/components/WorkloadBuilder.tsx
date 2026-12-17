"use client";

import React, { useState } from "react";
import { Plus, Sparkles, Trash2, AlertCircle, CheckCircle2, RotateCcw } from "lucide-react";
import { MODEL_CATALOG } from "@/lib/models";
import type { QualityRequirement, TaskType, WorkloadLine } from "@/lib/types";

const TASK_OPTIONS: Array<{ value: TaskType; label: string }> = [
  { value: "chat", label: "Chat / Support Assistant" },
  { value: "classification", label: "Classification / Extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code Generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / Multi-step" },
];

const QUALITY_OPTIONS: Array<{ value: QualityRequirement; label: string }> = [
  { value: "must_stay_frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  { value: "cheapest_that_works", label: "Cheapest that works" },
];

const PROVIDERS = Array.from(
  new Map(MODEL_CATALOG.map((m) => [m.provider, m.providerName])).entries()
);

const EXAMPLE_PROMPTS = [
  "We run a customer support bot on GPT-4o handling 40,000 chats/month with a long repeated system prompt, plus a nightly job on Claude Opus 4 that classifies 200,000 tickets.",
  "Internal coding copilot on Claude Sonnet 4 with 25,000 requests/month (avg 3000 input, 700 output tokens) and a RAG docs search on GPT-4.1 with 80,000 queries/month.",
];

export function createBlankLine(index: number): WorkloadLine {
  return {
    id: `line-${Date.now()}-${index}`,
    label: `Workload #${index}`,
    modelId: "openai-gpt-4o",
    requestsPerMonth: 50_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.4,
    batchableShare: 0.2,
    inferredFields: [],
  };
}

interface WorkloadBuilderProps {
  workloads: WorkloadLine[];
  onChange: (next: WorkloadLine[]) => void;
  onCalculate: () => void;
  onReset: () => void;
}

export default function WorkloadBuilder({
  workloads,
  onChange,
  onCalculate,
  onReset,
}: WorkloadBuilderProps) {
  const [plainText, setPlainText] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeBanner, setIntakeBanner] = useState<{
    type: "success" | "fallback";
    message: string;
  } | null>(null);

  async function handlePlainEnglishParse() {
    if (plainText.trim().length < 10) {
      setIntakeBanner({
        type: "fallback",
        message: "Please write at least a short sentence describing your models and monthly volume.",
      });
      return;
    }

    setIntakeLoading(true);
    setIntakeBanner(null);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: plainText.trim() }),
      });

      const data = (await res.json()) as {
        status: "ok" | "fallback";
        workloads?: WorkloadLine[];
        assumptionsNote?: string;
        error?: string;
      };

      if (data.status === "ok" && data.workloads && data.workloads.length > 0) {
        onChange(data.workloads);
        setIntakeBanner({
          type: "success",
          message:
            data.assumptionsNote ||
            "Workloads extracted! Fields highlighted with an 'Inferred' badge were estimated — review or tweak them below before calculating.",
        });
      } else {
        setIntakeBanner({
          type: "fallback",
          message:
            data.error ||
            "AI intake could not parse your text. You can edit the manual form below directly.",
        });
      }
    } catch {
      setIntakeBanner({
        type: "fallback",
        message:
          "Network error reaching AI intake. No problem — the deterministic manual calculator below works 100% offline.",
      });
    } finally {
      setIntakeLoading(false);
    }
  }

  function updateLine(id: string, patch: Partial<WorkloadLine>, clearedField?: string) {
    onChange(
      workloads.map((w) => {
        if (w.id !== id) return w;
        const nextInferred = clearedField
          ? (w.inferredFields ?? []).filter((f) => f !== clearedField)
          : w.inferredFields;
        return { ...w, ...patch, inferredFields: nextInferred };
      })
    );
  }

  function removeLine(id: string) {
    if (workloads.length <= 1) return;
    onChange(workloads.filter((w) => w.id !== id));
  }

  function addLine() {
    onChange([...workloads, createBlankLine(workloads.length + 1)]);
  }

  return (
    <section aria-label="Workload Input" className="space-y-6">
      {/* Plain-English AI Intake Card */}
      <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/80 p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">
              Describe Your Stack in Plain English{" "}
              <span className="text-xs font-normal text-slate-400">(Optional AI Intake)</span>
            </h2>
          </div>
          <span className="text-xs text-slate-400">{plainText.length}/1200</span>
        </div>

        <p className="mt-1 text-sm text-slate-300">
          Paste a rough description and we&apos;ll pre-fill the structured lines below for your review.
          All cost calculations stay 100% deterministic.
        </p>

        <textarea
          aria-label="Describe your LLM workload in plain English"
          value={plainText}
          onChange={(e) => setPlainText(e.target.value.slice(0, 1200))}
          rows={3}
          placeholder="e.g., We run a support bot on GPT-4o with 40k chats/month and a long system prompt, plus a nightly job tagging 200k tickets..."
          className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((ex, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPlainText(ex)}
                className="rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-xs text-slate-300 transition hover:border-indigo-400 hover:text-white"
              >
                Try Example {idx + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handlePlainEnglishParse}
            disabled={intakeLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {intakeLoading ? "Extracting..." : "Extract Workloads"}
          </button>
        </div>

        {intakeBanner && (
          <div
            role="status"
            className={`mt-3 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
              intakeBanner.type === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-amber-500/40 bg-amber-500/10 text-amber-200"
            }`}
          >
            {intakeBanner.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            )}
            <span>{intakeBanner.message}</span>
          </div>
        )}
      </div>

      {/* Multi-line Manual Workload Form */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Your LLM Workloads ({workloads.length})
            </h2>
            <p className="text-xs text-slate-400">
              Auto-saved in your browser — reloads won&apos;t lose your numbers.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={addLine}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Workload Line
            </button>
          </div>
        </div>

        {workloads.map((line, index) => {
          const inferred = new Set(line.inferredFields ?? []);
          const badge = (field: string) =>
            inferred.has(field) ? (
              <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                Inferred
              </span>
            ) : null;

          return (
            <div
              key={line.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-md"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600/30 text-xs font-bold text-indigo-300">
                    {index + 1}
                  </span>
                  <input
                    aria-label={`Workload ${index + 1} name`}
                    type="text"
                    value={line.label}
                    onChange={(e) => updateLine(line.id, { label: e.target.value }, "label")}
                    className="rounded-lg border border-transparent bg-transparent px-2 py-1 text-base font-semibold text-white hover:border-slate-700 focus:border-indigo-400 focus:bg-slate-950 focus:outline-none"
                  />
                </div>
                {workloads.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${line.label}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Provider + Model */}
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Current Provider &amp; Model {badge("modelId")}
                  </label>
                  <select
                    value={line.modelId}
                    onChange={(e) => updateLine(line.id, { modelId: e.target.value }, "modelId")}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  >
                    {PROVIDERS.map(([provId, provName]) => (
                      <optgroup key={provId} label={provName}>
                        {MODEL_CATALOG.filter((m) => m.provider === provId).map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} (${m.inputPer1M}/${m.outputPer1M} per 1M)
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                {/* Requests / month */}
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Requests / Month {badge("requestsPerMonth")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1_000_000_000}
                    value={line.requestsPerMonth}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        { requestsPerMonth: Math.max(1, Number(e.target.value) || 1) },
                        "requestsPerMonth"
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                {/* Task Type */}
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Task Type {badge("taskType")}
                  </label>
                  <select
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(line.id, { taskType: e.target.value as TaskType }, "taskType")
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  >
                    {TASK_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Avg Input Tokens */}
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Avg Input Tokens / Req {badge("avgInputTokens")}
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={500_000}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        { avgInputTokens: Math.max(10, Number(e.target.value) || 10) },
                        "avgInputTokens"
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                {/* Avg Output Tokens */}
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Avg Output Tokens / Req {badge("avgOutputTokens")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100_000}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        { avgOutputTokens: Math.max(1, Number(e.target.value) || 1) },
                        "avgOutputTokens"
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                {/* Quality Requirement */}
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Quality Requirement {badge("qualityRequirement")}
                  </label>
                  <select
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        { qualityRequirement: e.target.value as QualityRequirement },
                        "qualityRequirement"
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  >
                    {QUALITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Caching & Batch Sliders */}
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">
                      Repeated Input Prefix (Prompt Caching) {badge("repeatedPrefixShare")}
                    </span>
                    <span className="font-semibold text-indigo-300">
                      {Math.round(line.repeatedPrefixShare * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={95}
                    step={5}
                    aria-label="Repeated input prefix percentage"
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        { repeatedPrefixShare: Number(e.target.value) / 100 },
                        "repeatedPrefixShare"
                      )
                    }
                    className="mt-2 w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">
                      Can Wait up to 24h (Batch Pricing) {badge("batchableShare")}
                    </span>
                    <span className="font-semibold text-emerald-300">
                      {Math.round(line.batchableShare * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    aria-label="Batchable requests percentage"
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        { batchableShare: Number(e.target.value) / 100 },
                        "batchableShare"
                      )
                    }
                    className="mt-2 w-full accent-emerald-500"
                  />
                </div>
              </div>
            </div>
          );
        })}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onCalculate}
            className="w-full rounded-xl bg-emerald-500 px-6 py-3 text-base font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 sm:w-auto"
          >
            Calculate Exact Savings →
          </button>
        </div>
      </div>
    </section>
  );
}
