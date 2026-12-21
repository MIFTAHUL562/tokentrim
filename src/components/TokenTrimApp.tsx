"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { optimizeWorkloads } from "@/lib/costEngine";
import type { WorkloadLine } from "@/lib/types";
import WorkloadBuilder from "./WorkloadBuilder";
import ResultsDashboard from "./ResultsDashboard";

const STORAGE_KEY = "tokentrim_workloads_v1";

const DEFAULT_WORKLOADS: WorkloadLine[] = [
  {
    id: "demo-1",
    label: "Customer Support Chat",
    modelId: "openai-gpt-4o",
    requestsPerMonth: 60_000,
    avgInputTokens: 2_500,
    avgOutputTokens: 450,
    taskType: "chat",
    qualityRequirement: "must_stay_frontier",
    repeatedPrefixShare: 0.65,
    batchableShare: 0,
  },
  {
    id: "demo-2",
    label: "Nightly Ticket Summarisation",
    modelId: "anthropic-claude-sonnet-4",
    requestsPerMonth: 100_000,
    avgInputTokens: 1_800,
    avgOutputTokens: 300,
    taskType: "summarisation",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.5,
    batchableShare: 0.85,
  },
];

export default function TokenTrimApp() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>(DEFAULT_WORKLOADS);
  const [hydrated, setHydrated] = useState(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  // Restore saved workloads from localStorage on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkloadLine[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWorkloads(parsed);
        }
      }
    } catch {
      // Ignore malformed localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist workloads across page reloads
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      // Ignore quota errors
    }
  }, [workloads, hydrated]);

  const report = useMemo(() => optimizeWorkloads(workloads), [workloads]);

  function handleCalculate() {
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleReset() {
    setWorkloads(DEFAULT_WORKLOADS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  return (
    <div className="space-y-12">
      <WorkloadBuilder
        workloads={workloads}
        onChange={setWorkloads}
        onCalculate={handleCalculate}
        onReset={handleReset}
      />

      <div ref={resultsRef} className="scroll-mt-8">
        <ResultsDashboard report={report} workloads={workloads} />
      </div>
    </div>
  );
}
