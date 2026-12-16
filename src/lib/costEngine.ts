import {
  MODEL_CATALOG,
  QUALITY_THRESHOLDS,
  ROUTING_EASY_SHARE,
  getModelById,
} from "./models.ts";
import type {
  CostOptimizationReport,
  LeverBreakdown,
  LineOptimizationResult,
  ModelOptionComparison,
  ModelSpec,
  WorkloadLine,
} from "./types.ts";

/** Flat Meterline committed-capacity discount applied on top of post-lever spend */
export const METERLINE_COMMITTED_DISCOUNT = 0.2;

export const LEVER_ORDER_EXPLANATION: string[] = [
  "1. Model Downgrade: Switch to the cheapest model whose benchmark quality meets your task & quality tier (never recommends a more expensive model).",
  "2. Prompt Caching: Applied strictly to the recommended model's repeated input prefix share using that provider's published cache read/write rates (zero double-counting on the replaced model).",
  "3. Batch Pricing: Applied strictly to the deferrable traffic share (24h window) of the post-downgrade, post-caching spend.",
  "4. Smart Routing: If the recommended model is still flagship or mid-tier, routes the easy share of non-batch requests to the cheapest capable small model.",
  "5. Committed Capacity (Meterline): Flat 20% discount applied last to the remaining post-lever monthly spend.",
];

export function calculateBaseMonthlyCost(
  model: ModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const inputMillions = (requestsPerMonth * avgInputTokens) / 1_000_000;
  const outputMillions = (requestsPerMonth * avgOutputTokens) / 1_000_000;
  return inputMillions * model.inputPer1M + outputMillions * model.outputPer1M;
}

/**
 * Computes monthly cost after prompt caching on a given model.
 * Assumes 95% cache hit rate on the repeated prefix (5% periodic cache refreshes/writes).
 */
export function calculateCostWithCaching(
  model: ModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedPrefixShare: number
): number {
  const clampedPrefix = Math.max(0, Math.min(0.95, repeatedPrefixShare));
  const baseCost = calculateBaseMonthlyCost(
    model,
    requestsPerMonth,
    avgInputTokens,
    avgOutputTokens
  );

  if (clampedPrefix <= 0 || model.cacheReadPer1M === null) {
    return baseCost;
  }

  const inputMillions = (requestsPerMonth * avgInputTokens) / 1_000_000;
  const outputMillions = (requestsPerMonth * avgOutputTokens) / 1_000_000;

  const cachedInputMillions = inputMillions * clampedPrefix;
  const uncachedInputMillions = inputMillions * (1 - clampedPrefix);

  const cacheHitRate = 0.95;
  const writePrice = model.cacheWritePer1M ?? model.inputPer1M;

  const cachedInputCost =
    cachedInputMillions * cacheHitRate * model.cacheReadPer1M +
    cachedInputMillions * (1 - cacheHitRate) * writePrice;
  const uncachedInputCost = uncachedInputMillions * model.inputPer1M;
  const outputCost = outputMillions * model.outputPer1M;

  const withCaching = cachedInputCost + uncachedInputCost + outputCost;
  // Never charge more than base cost if cache writes outweigh reads
  return Math.min(baseCost, withCaching);
}

function selectRecommendedModel(line: WorkloadLine, currentModel: ModelSpec): ModelSpec {
  const minQuality = QUALITY_THRESHOLDS[line.qualityRequirement][line.taskType];
  const currentCost = calculateBaseMonthlyCost(
    currentModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const eligible = MODEL_CATALOG.filter(
    (m) => m.taskQuality[line.taskType] >= minQuality
  ).sort(
    (a, b) =>
      calculateBaseMonthlyCost(
        a,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ) -
      calculateBaseMonthlyCost(
        b,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      )
  );

  const cheapestEligible = eligible[0];
  if (!cheapestEligible) {
    return currentModel;
  }

  const cheapestCost = calculateBaseMonthlyCost(
    cheapestEligible,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  // Never recommend a model that is more expensive than the current one
  if (cheapestCost >= currentCost - 0.0001) {
    return currentModel;
  }

  return cheapestEligible;
}

function selectSmallRoutingModel(
  line: WorkloadLine,
  primaryModel: ModelSpec
): ModelSpec | null {
  if (primaryModel.tier === "small") {
    return null;
  }

  const minSmallQuality = QUALITY_THRESHOLDS.cheapest_that_works[line.taskType];
  const primaryCost = calculateBaseMonthlyCost(
    primaryModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const smallCandidates = MODEL_CATALOG.filter(
    (m) =>
      m.tier === "small" &&
      m.taskQuality[line.taskType] >= minSmallQuality &&
      calculateBaseMonthlyCost(
        m,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ) < primaryCost
  ).sort(
    (a, b) =>
      calculateBaseMonthlyCost(
        a,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ) -
      calculateBaseMonthlyCost(
        b,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      )
  );

  return smallCandidates[0] ?? null;
}

function buildTopOptions(
  line: WorkloadLine,
  currentModel: ModelSpec,
  currentMonthlyCost: number
): ModelOptionComparison[] {
  const minQuality = QUALITY_THRESHOLDS[line.qualityRequirement][line.taskType];

  const eligible = MODEL_CATALOG.filter(
    (m) => m.taskQuality[line.taskType] >= minQuality
  ).sort(
    (a, b) =>
      calculateBaseMonthlyCost(
        a,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ) -
      calculateBaseMonthlyCost(
        b,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      )
  );

  const top3 = eligible.slice(0, 3);

  return top3.map((m) => {
    const cost = calculateBaseMonthlyCost(
      m,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens
    );
    const savings = Math.max(0, currentMonthlyCost - cost);
    const qualityDiff =
      m.taskQuality[line.taskType] - currentModel.taskQuality[line.taskType];

    let tradeoff = "Comparable quality at lower per-token cost.";
    if (m.id === currentModel.id) {
      tradeoff = "Your current model — already cost-optimal for this tier.";
    } else if (qualityDiff >= 0) {
      tradeoff = `Matches or beats ${currentModel.name} on ${line.taskType} benchmarks while cutting token cost.`;
    } else if (qualityDiff >= -5) {
      tradeoff = `Slight quality trade-off (${qualityDiff} pts) for major cost reduction.`;
    } else {
      tradeoff = `Lower reasoning ceiling (${qualityDiff} pts), best suited for simpler ${line.taskType} prompts.`;
    }

    return {
      modelId: m.id,
      modelName: m.name,
      providerName: m.providerName,
      tier: m.tier,
      monthlyCost: round2(cost),
      monthlySavings: round2(savings),
      qualityScore: m.taskQuality[line.taskType],
      tradeoff,
    };
  });
}

export function optimizeWorkloadLine(line: WorkloadLine): LineOptimizationResult {
  const currentModel = getModelById(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId: ${line.modelId}`);
  }

  // Step 0: Baseline current monthly cost (no levers applied)
  const currentMonthlyCost = calculateBaseMonthlyCost(
    currentModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  // Step 1: Model Downgrade
  const recommendedModel = selectRecommendedModel(line, currentModel);
  const afterDowngradeCost = calculateBaseMonthlyCost(
    recommendedModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );
  const modelDowngradeSavings = Math.max(0, currentMonthlyCost - afterDowngradeCost);

  // Step 2: Prompt Caching (applied strictly to the recommended model)
  const afterCachingCost = calculateCostWithCaching(
    recommendedModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens,
    line.repeatedPrefixShare
  );
  const promptCachingSavings = Math.max(0, afterDowngradeCost - afterCachingCost);

  // Step 3: Batch Pricing (applied strictly to the batchable share of post-caching spend)
  const clampedBatchShare = Math.max(0, Math.min(1, line.batchableShare));
  const batchSavings =
    afterCachingCost * clampedBatchShare * recommendedModel.batchDiscount;
  const afterBatchCost = Math.max(0, afterCachingCost - batchSavings);

  // Step 4: Smart Routing (applied strictly to the NON-batch share so we never double-count batch)
  const routingTargetModel = selectSmallRoutingModel(line, recommendedModel);
  let smartRoutingSavings = 0;
  let routingSplitPercent = 0;

  if (routingTargetModel && clampedBatchShare < 1) {
    const easyShare = ROUTING_EASY_SHARE[line.taskType];
    const nonBatchShare = 1 - clampedBatchShare;
    const routedShareOfTotal = nonBatchShare * easyShare;

    const primaryCostForRouted = afterCachingCost * routedShareOfTotal;
    const smallModelCostForRouted =
      calculateCostWithCaching(
        routingTargetModel,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens,
        line.repeatedPrefixShare
      ) * routedShareOfTotal;

    if (smallModelCostForRouted < primaryCostForRouted) {
      smartRoutingSavings = primaryCostForRouted - smallModelCostForRouted;
      routingSplitPercent = Math.round(routedShareOfTotal * 100);
    }
  }
  const afterRoutingCost = Math.max(0, afterBatchCost - smartRoutingSavings);

  // Step 5: Meterline Committed Capacity (flat 20% off remaining post-lever bill)
  const committedCapacitySavings = afterRoutingCost * METERLINE_COMMITTED_DISCOUNT;
  const finalOptimizedCost = Math.max(0, afterRoutingCost - committedCapacitySavings);

  const totalMonthlySavings = Math.max(0, currentMonthlyCost - finalOptimizedCost);
  const savingsPercent =
    currentMonthlyCost > 0 ? (totalMonthlySavings / currentMonthlyCost) * 100 : 0;

  const reasonParts: string[] = [];
  if (recommendedModel.id !== currentModel.id) {
    reasonParts.push(
      `Switch from ${currentModel.name} to ${recommendedModel.name} (${recommendedModel.providerName})`
    );
  } else {
    reasonParts.push(`Keep ${currentModel.name} as your base model`);
  }
  if (promptCachingSavings > 0.5) {
    reasonParts.push("enable prompt caching on the repeated system prefix");
  }
  if (batchSavings > 0.5) {
    reasonParts.push("shift deferrable traffic to batch pricing");
  }
  if (smartRoutingSavings > 0.5 && routingTargetModel) {
    reasonParts.push(
      `route ~${routingSplitPercent}% of simpler requests to ${routingTargetModel.name}`
    );
  }
  reasonParts.push("apply Meterline's 20% committed-capacity discount");

  const reason = `${reasonParts.join(", ")}.`;

  return {
    lineId: line.id,
    label: line.label,
    currentModel,
    recommendedModel,
    currentMonthlyCost: round2(currentMonthlyCost),
    afterDowngradeCost: round2(afterDowngradeCost),
    afterCachingCost: round2(afterCachingCost),
    afterBatchCost: round2(afterBatchCost),
    afterRoutingCost: round2(afterRoutingCost),
    finalOptimizedCost: round2(finalOptimizedCost),
    levers: {
      modelDowngrade: round2(modelDowngradeSavings),
      promptCaching: round2(promptCachingSavings),
      batchPricing: round2(batchSavings),
      smartRouting: round2(smartRoutingSavings),
      committedCapacity: round2(committedCapacitySavings),
    },
    totalMonthlySavings: round2(totalMonthlySavings),
    savingsPercent: round2(savingsPercent),
    reason,
    routingSplitPercent,
    routingTargetModel,
    topOptions: buildTopOptions(line, currentModel, currentMonthlyCost),
  };
}

export function optimizeWorkloads(lines: WorkloadLine[]): CostOptimizationReport {
  const results = lines.map(optimizeWorkloadLine);

  const currentMonthlySpend = round2(
    results.reduce((acc, r) => acc + r.currentMonthlyCost, 0)
  );
  const optimizedMonthlySpend = round2(
    results.reduce((acc, r) => acc + r.finalOptimizedCost, 0)
  );
  const totalMonthlySavings = round2(
    Math.max(0, currentMonthlySpend - optimizedMonthlySpend)
  );
  const totalAnnualSavings = round2(totalMonthlySavings * 12);
  const savingsPercent =
    currentMonthlySpend > 0
      ? round2((totalMonthlySavings / currentMonthlySpend) * 100)
      : 0;

  const aggregateLevers: LeverBreakdown = {
    modelDowngrade: round2(
      results.reduce((acc, r) => acc + r.levers.modelDowngrade, 0)
    ),
    promptCaching: round2(
      results.reduce((acc, r) => acc + r.levers.promptCaching, 0)
    ),
    batchPricing: round2(
      results.reduce((acc, r) => acc + r.levers.batchPricing, 0)
    ),
    smartRouting: round2(
      results.reduce((acc, r) => acc + r.levers.smartRouting, 0)
    ),
    committedCapacity: round2(
      results.reduce((acc, r) => acc + r.levers.committedCapacity, 0)
    ),
  };

  let ctaTier: CostOptimizationReport["ctaTier"] = "moderate_savings";
  if (totalMonthlySavings > 1000) {
    ctaTier = "high_savings";
  } else if (totalMonthlySavings < 50) {
    ctaTier = "already_efficient";
  }

  return {
    lines: results,
    currentMonthlySpend,
    optimizedMonthlySpend,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsPercent,
    aggregateLevers,
    committedDiscountRate: METERLINE_COMMITTED_DISCOUNT,
    leverOrderExplanation: LEVER_ORDER_EXPLANATION,
    ctaTier,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
