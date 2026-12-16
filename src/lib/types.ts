import { z } from "zod";

export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelTier = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export interface ModelSpec {
  id: string;
  provider: ProviderId;
  providerName: string;
  name: string;
  tier: ModelTier;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** USD per 1M cached input read tokens (null if prompt caching unsupported) */
  cacheReadPer1M: number | null;
  /** USD per 1M cache write tokens (null if free or unsupported) */
  cacheWritePer1M: number | null;
  /** Batch API discount fraction (e.g. 0.50 = 50% off; 0 if unsupported) */
  batchDiscount: number;
  /** Quality score (1-100) per task type grounded in public benchmarks */
  taskQuality: Record<TaskType, number>;
  pricingUrl: string;
  checkedDate: string;
}

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** 0 to 1: share of input tokens that is a repeated prefix (system prompt / shared context) */
  repeatedPrefixShare: number;
  /** 0 to 1: share of requests that can wait up to 24h for batch processing */
  batchableShare: number;
  /** Tracks which fields were inferred by AI intake so the UI can highlight them */
  inferredFields?: string[];
}

export interface ModelOptionComparison {
  modelId: string;
  modelName: string;
  providerName: string;
  tier: ModelTier;
  monthlyCost: number;
  monthlySavings: number;
  qualityScore: number;
  tradeoff: string;
}

export interface LeverBreakdown {
  modelDowngrade: number;
  promptCaching: number;
  batchPricing: number;
  smartRouting: number;
  committedCapacity: number;
}

export interface LineOptimizationResult {
  lineId: string;
  label: string;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  currentMonthlyCost: number;
  afterDowngradeCost: number;
  afterCachingCost: number;
  afterBatchCost: number;
  afterRoutingCost: number;
  finalOptimizedCost: number;
  levers: LeverBreakdown;
  totalMonthlySavings: number;
  savingsPercent: number;
  reason: string;
  routingSplitPercent: number;
  routingTargetModel: ModelSpec | null;
  topOptions: ModelOptionComparison[];
}

export interface CostOptimizationReport {
  lines: LineOptimizationResult[];
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsPercent: number;
  aggregateLevers: LeverBreakdown;
  committedDiscountRate: number;
  leverOrderExplanation: string[];
  ctaTier: "high_savings" | "moderate_savings" | "already_efficient";
}

/** Zod schema for validating structured output from Plain-English LLM Intake */
export const IntakeWorkloadLineSchema = z.object({
  label: z.string().min(1).max(80),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  avgInputTokens: z.number().int().min(10).max(500_000),
  avgOutputTokens: z.number().int().min(1).max(100_000),
  taskType: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]),
  qualityRequirement: z.enum([
    "must_stay_frontier",
    "good_enough",
    "cheapest_that_works",
  ]),
  repeatedPrefixShare: z.number().min(0).max(0.95),
  batchableShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).default([]),
});

export const IntakeResponseSchema = z.object({
  workloads: z.array(IntakeWorkloadLineSchema).min(1).max(10),
  assumptionsNote: z.string().max(400).optional(),
});

export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;
