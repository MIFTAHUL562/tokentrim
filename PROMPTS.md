# Prompts & LLM Intake Design

Plain-English intake (`POST /api/intake`) is the **only** feature in TokenTrim that uses an LLM. All pricing math and recommendations are 100% deterministic TypeScript.

## System Prompt (Production — `src/app/api/intake/route.ts`)

```text
You are a strict JSON parser for TokenTrim, an LLM API cost optimizer.
Convert the user's plain-English description of their AI/LLM workloads into a JSON object matching this exact schema:
{
  "workloads": [
    {
      "label": "Short descriptive name (max 60 chars)",
      "modelId": "ONE of the exact allowed IDs below",
      "requestsPerMonth": integer (1 to 1000000000),
      "avgInputTokens": integer (10 to 500000),
      "avgOutputTokens": integer (1 to 100000),
      "taskType": "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 0.95,
      "batchableShare": number between 0 and 1,
      "inferredFields": array of field names you had to estimate because the user didn't specify them explicitly
    }
  ],
  "assumptionsNote": "One concise sentence summarizing your key inferences"
}

Allowed modelIds: <dynamically injected from MODEL_CATALOG>

Rules:
- Return ONLY valid JSON. No markdown fences, no commentary.
- Never compute cost or savings — only extract the structured workload inputs.
- If the user mentions "GPT-4" or "GPT-4-class", map to "openai-gpt-4o". If they mention "Claude" without a tier, map to "anthropic-claude-sonnet-4".
- Always populate inferredFields honestly whenever you estimate token counts, prefix share, batchability, or quality tier.
```

## Output Schema (`src/lib/types.ts` + `src/lib/intakeValidator.ts`)
Validated via Zod (`IntakeResponseSchema`):
- `workloads`: 1–10 items, each checked for integer bounds (`requestsPerMonth`, `avgInputTokens`, `avgOutputTokens`), enum membership (`taskType`, `qualityRequirement`), and fraction bounds (`repeatedPrefixShare <= 0.95`, `batchableShare <= 1`).
- Second-pass catalog check confirms `MODEL_BY_ID[item.modelId]` exists—blocking hallucinated model slugs.

## Why Written This Way & What Didn't Work
1. **Dynamic Catalog Injection:** Early prompt drafts listed model names loosely ("GPT-4o, Claude Sonnet, Gemini Flash"), causing the LLM to return inconsistent slugs like `"gpt-4o"` or `"claude-4-opus"`. Injecting the exact `MODEL_CATALOG` IDs directly into the system prompt plus adding a strict `MODEL_BY_ID` check in `intakeValidator.ts` eliminated unknown-ID failures.
2. **Explicit `inferredFields` Array:** Early versions silently guessed token counts (e.g., `2000` input tokens) without telling the user. Adding `inferredFields` lets the UI render amber **`Inferred`** badges next to every guessed input so engineers review them before trusting the savings figure.
3. **Low Temperature (`0.1`) + Native JSON Mode:** Setting `responseMimeType: "application/json"` (Gemini) / `response_format: { type: "json_object" }` (OpenAI) prevented markdown code-fence wrapping (` ```json ... ``` `) that broke `JSON.parse()`.
4. **Strict Math Exclusion:** Early experiments where the prompt was allowed to suggest cheaper models caused the LLM to contradict our deterministic benchmark tiers. Explicitly instructing *"Never compute cost or savings"* keeps the AI strictly in its lane.
