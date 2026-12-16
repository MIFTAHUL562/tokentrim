import { MODEL_BY_ID } from "./models.ts";
import { IntakeResponseSchema } from "./types.ts";
import type { WorkloadLine } from "./types.ts";

export interface IntakeValidationResult {
  ok: true;
  workloads: WorkloadLine[];
  assumptionsNote?: string;
}

export interface IntakeValidationError {
  ok: false;
  error: string;
}

/**
 * Validates raw JSON output returned by the Plain-English LLM intake endpoint.
 * Rejects malformed payloads, unknown model IDs, or out-of-range numbers so the UI
 * can safely fall back to the manual workload form.
 */
export function validateIntakePayload(
  raw: unknown
): IntakeValidationResult | IntakeValidationError {
  const parsed = IntakeResponseSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error: `Invalid AI intake output at ${firstIssue?.path.join(".") || "root"}: ${firstIssue?.message || "schema mismatch"}`,
    };
  }

  const workloads: WorkloadLine[] = [];
  for (let i = 0; i < parsed.data.workloads.length; i++) {
    const item = parsed.data.workloads[i];
    if (!MODEL_BY_ID[item.modelId]) {
      return {
        ok: false,
        error: `Unknown modelId "${item.modelId}" in workload line ${i + 1}`,
      };
    }

    workloads.push({
      id: `intake-${i + 1}`,
      label: item.label.trim(),
      modelId: item.modelId,
      requestsPerMonth: item.requestsPerMonth,
      avgInputTokens: item.avgInputTokens,
      avgOutputTokens: item.avgOutputTokens,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      repeatedPrefixShare: item.repeatedPrefixShare,
      batchableShare: item.batchableShare,
      inferredFields: item.inferredFields,
    });
  }

  return {
    ok: true,
    workloads,
    assumptionsNote: parsed.data.assumptionsNote,
  };
}
