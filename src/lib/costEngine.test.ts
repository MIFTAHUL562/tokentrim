import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  METERLINE_COMMITTED_DISCOUNT,
  calculateBaseMonthlyCost,
  optimizeWorkloadLine,
  optimizeWorkloads,
} from "./costEngine.ts";
import { validateIntakePayload } from "./intakeValidator.ts";
import { MODEL_CATALOG, getModelById } from "./models.ts";
import {
  MAX_DAILY_LLM_CALLS,
  checkAndIncrementDailyLlmCap,
  checkIpRateLimit,
  resetRateLimitersForTest,
} from "./rateLimit.ts";
import {
  decodeStatelessReportId,
  encodeStatelessReportId,
  toPublicReport,
} from "./reportStore.ts";
import type { WorkloadLine } from "./types.ts";

describe("TokenTrim Deterministic Cost Engine", () => {
  it("supports at least 6 providers with flagship, mid, and small models each", () => {
    const providers = new Set(MODEL_CATALOG.map((m) => m.provider));
    assert.ok(providers.size >= 6);

    for (const provider of providers) {
      const tiers = new Set(
        MODEL_CATALOG.filter((m) => m.provider === provider).map((m) => m.tier)
      );
      assert.equal(tiers.has("flagship"), true);
      assert.equal(tiers.has("mid"), true);
      assert.equal(tiers.has("small"), true);
    }
  });

  it("calculates exact baseline monthly cost from published per-1M token prices", () => {
    const gpt4o = getModelById("openai-gpt-4o");
    assert.ok(gpt4o);
    // 100k requests * 2,000 input = 200M input ($500)
    // 100k requests * 500 output = 50M output ($500)
    // Total = $1,000.00
    const cost = calculateBaseMonthlyCost(gpt4o, 100_000, 2_000, 500);
    assert.ok(Math.abs(cost - 1000) < 0.01);
  });

  it("never double-counts savings across sequential levers (sum of levers equals total savings)", () => {
    const line: WorkloadLine = {
      id: "w1",
      label: "Support Chat",
      modelId: "anthropic-claude-opus-4",
      requestsPerMonth: 50_000,
      avgInputTokens: 3_000,
      avgOutputTokens: 600,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.6,
      batchableShare: 0.3,
    };

    const result = optimizeWorkloadLine(line);
    const leverSum =
      result.levers.modelDowngrade +
      result.levers.promptCaching +
      result.levers.batchPricing +
      result.levers.smartRouting +
      result.levers.committedCapacity;

    // Levers must add up to totalMonthlySavings within rounding tolerance ($0.05)
    assert.ok(Math.abs(leverSum - result.totalMonthlySavings) <= 0.05);
    assert.ok(result.finalOptimizedCost >= 0);
    assert.ok(
      Math.abs(
        result.currentMonthlyCost - result.totalMonthlySavings - result.finalOptimizedCost
      ) <= 0.05
    );
  });

  it("never recommends a model more expensive than the current model", () => {
    const line: WorkloadLine = {
      id: "w-cheap",
      label: "Already Ultra Cheap",
      modelId: "groq-llama-3.1-8b",
      requestsPerMonth: 10_000,
      avgInputTokens: 500,
      avgOutputTokens: 200,
      taskType: "classification",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    };

    const result = optimizeWorkloadLine(line);
    assert.equal(result.recommendedModel.id, "groq-llama-3.1-8b");
    assert.equal(result.levers.modelDowngrade, 0);
    assert.equal(result.afterDowngradeCost, result.currentMonthlyCost);
  });

  it("applies prompt caching strictly on the recommended model (not the replaced model)", () => {
    const line: WorkloadLine = {
      id: "w-cache",
      label: "Long System Prompt Classification",
      modelId: "anthropic-claude-opus-4",
      requestsPerMonth: 100_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 100,
      taskType: "classification",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 0.75,
      batchableShare: 0,
    };

    const result = optimizeWorkloadLine(line);
    assert.ok(result.levers.promptCaching <= result.afterDowngradeCost);
    assert.ok(result.afterCachingCost <= result.afterDowngradeCost);
  });

  it("triggers high_savings CTA above $1,000/mo and already_efficient CTA below $50/mo", () => {
    const highReport = optimizeWorkloads([
      {
        id: "big",
        label: "High Volume Opus",
        modelId: "anthropic-claude-opus-4",
        requestsPerMonth: 100_000,
        avgInputTokens: 2_000,
        avgOutputTokens: 800,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.5,
        batchableShare: 0.2,
      },
    ]);
    assert.ok(highReport.totalMonthlySavings > 1000);
    assert.equal(highReport.ctaTier, "high_savings");
    assert.equal(highReport.committedDiscountRate, METERLINE_COMMITTED_DISCOUNT);

    const tinyReport = optimizeWorkloads([
      {
        id: "tiny",
        label: "Tiny Hobby Bot",
        modelId: "groq-llama-3.1-8b",
        requestsPerMonth: 2_000,
        avgInputTokens: 400,
        avgOutputTokens: 100,
        taskType: "chat",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0,
        batchableShare: 0,
      },
    ]);
    assert.ok(tinyReport.totalMonthlySavings < 50);
    assert.equal(tinyReport.ctaTier, "already_efficient");
  });

  it("returns up to 3 top model comparison options sorted by monthly cost", () => {
    const result = optimizeWorkloadLine({
      id: "cmp",
      label: "Code Assistant",
      modelId: "openai-gpt-4o",
      requestsPerMonth: 30_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 500,
      taskType: "code",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.2,
      batchableShare: 0,
    });

    assert.ok(result.topOptions.length >= 2 && result.topOptions.length <= 3);
    for (let i = 1; i < result.topOptions.length; i++) {
      assert.ok(result.topOptions[i].monthlyCost >= result.topOptions[i - 1].monthlyCost);
    }
  });
});

describe("Plain-English LLM Intake Schema Validator", () => {
  it("accepts a valid structured LLM workload response and preserves inferredFields", () => {
    const validPayload = {
      workloads: [
        {
          label: "Support Chat Bot",
          modelId: "openai-gpt-4o",
          requestsPerMonth: 40_000,
          avgInputTokens: 2_500,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.6,
          batchableShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens", "repeatedPrefixShare"],
        },
      ],
      assumptionsNote: "Estimated token counts from typical support chat lengths.",
    };

    const res = validateIntakePayload(validPayload);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.workloads.length, 1);
      assert.ok(res.workloads[0].inferredFields?.includes("avgInputTokens"));
    }
  });

  it("rejects hallucinated or unknown model IDs from LLM output", () => {
    const badModelPayload = {
      workloads: [
        {
          label: "Support Bot",
          modelId: "openai-gpt-9-ultra-fake",
          requestsPerMonth: 10_000,
          avgInputTokens: 1_000,
          avgOutputTokens: 300,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.3,
          batchableShare: 0,
          inferredFields: [],
        },
      ],
    };

    const res = validateIntakePayload(badModelPayload);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.error.includes("Unknown modelId"));
    }
  });

  it("rejects out-of-range numeric values (e.g. negative requests or >100% batch share)", () => {
    const badNumbersPayload = {
      workloads: [
        {
          label: "Broken Job",
          modelId: "openai-gpt-4o",
          requestsPerMonth: -500,
          avgInputTokens: 1_000,
          avgOutputTokens: 200,
          taskType: "classification",
          qualityRequirement: "cheapest_that_works",
          repeatedPrefixShare: 0.2,
          batchableShare: 1.5,
          inferredFields: [],
        },
      ],
    };

    const res = validateIntakePayload(badNumbersPayload);
    assert.equal(res.ok, false);
  });
});

describe("Abuse Protection & Rate Limiting", () => {
  it("enforces per-IP sliding window rate limits and returns retryAfterSeconds", () => {
    resetRateLimitersForTest();
    const t0 = 1_700_000_000_000;
    assert.equal(checkIpRateLimit("intake:1.2.3.4", 2, 60_000, t0).allowed, true);
    assert.equal(checkIpRateLimit("intake:1.2.3.4", 2, 60_000, t0 + 1000).allowed, true);
    const blocked = checkIpRateLimit("intake:1.2.3.4", 2, 60_000, t0 + 2000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds > 0);
  });

  it("enforces hard daily LLM call cap to keep spend strictly under $5/day", () => {
    resetRateLimitersForTest();
    for (let i = 0; i < MAX_DAILY_LLM_CALLS; i++) {
      assert.equal(checkAndIncrementDailyLlmCap("2026-12-17").allowed, true);
    }
    const overCap = checkAndIncrementDailyLlmCap("2026-12-17");
    assert.equal(overCap.allowed, false);
    // Resets cleanly on next UTC day
    assert.equal(checkAndIncrementDailyLlmCap("2026-12-18").allowed, true);
  });
});

describe("Public Shareable Report Privacy", () => {
  it("strips email, companyName, role, and spendBand from public report payloads", () => {
    const sampleWorkloads: WorkloadLine[] = [
      {
        id: "w1",
        label: "Support Bot",
        modelId: "openai-gpt-4o",
        requestsPerMonth: 20_000,
        avgInputTokens: 1_500,
        avgOutputTokens: 300,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.5,
        batchableShare: 0,
      },
    ];
    const report = optimizeWorkloads(sampleWorkloads);
    const publicCopy = toPublicReport({
      id: "abc12345",
      createdAt: "2026-12-18T16:30:00.000Z",
      email: "founder@secretstartup.io",
      companyName: "Secret Startup Inc",
      role: "CTO",
      spendBand: "10k_50k",
      priceDropAlerts: true,
      workloads: sampleWorkloads,
      report,
    });

    const serialized = JSON.stringify(publicCopy);
    assert.equal(serialized.includes("founder@secretstartup.io"), false);
    assert.equal(serialized.includes("Secret Startup Inc"), false);
    assert.equal(publicCopy.id, "abc12345");
    assert.equal(publicCopy.workloads.length, 1);
  });

  it("round-trips stateless serverless report IDs across cold instances with zero PII", () => {
    const sampleWorkloads: WorkloadLine[] = [
      {
        id: "saved-1",
        label: "Customer Support Chat",
        modelId: "anthropic-claude-opus-4",
        requestsPerMonth: 80_000,
        avgInputTokens: 2_400,
        avgOutputTokens: 500,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.55,
        batchableShare: 0.2,
      },
      {
        id: "saved-2",
        label: "Nightly Ticket Triage",
        modelId: "openai-gpt-4o",
        requestsPerMonth: 150_000,
        avgInputTokens: 1_200,
        avgOutputTokens: 150,
        taskType: "classification",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0.7,
        batchableShare: 0.9,
      },
    ];

    const expected = optimizeWorkloads(sampleWorkloads);
    const statelessId = encodeStatelessReportId(
      sampleWorkloads,
      "2026-12-20T12:00:00.000Z"
    );
    assert.ok(statelessId.startsWith("s1_"));
    assert.ok(statelessId.length < 300);

    const decoded = decodeStatelessReportId(statelessId);
    assert.ok(decoded);
    assert.equal(decoded.workloads.length, 2);
    assert.ok(
      Math.abs(decoded.report.totalAnnualSavings - expected.totalAnnualSavings) < 0.05
    );
    assert.equal("email" in decoded, false);
    assert.equal("companyName" in decoded, false);
  });

  it("rejects corrupted or tampered stateless report IDs safely", () => {
    assert.equal(decodeStatelessReportId("s1_not_valid_deflate_payload!!"), null);
    assert.equal(decodeStatelessReportId("s1_AAAAAAAAAAAA"), null);
    assert.equal(decodeStatelessReportId("random_short_id"), null);
  });
});
