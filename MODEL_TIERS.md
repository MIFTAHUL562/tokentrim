# Model Quality Tiers & Benchmark Sources

Every model in `src/lib/models.ts` is assigned a task-specific quality score (1–100) across 6 workload types (`chat`, `classification`, `summarisation`, `code`, `rag`, `agentic`). Below are the public leaderboards and provider docs used to anchor these tiers, plus where engineering judgment was applied.

## Primary Public Sources
- **LMSYS Chatbot Arena Leaderboard** (general chat & instruction following): https://lmarena.ai/
- **Artificial Analysis Intelligence Index** (cross-provider quality vs. price): https://artificialanalysis.ai/leaderboards/models
- **SWE-bench Verified & LiveCodeBench** (code generation & agentic reliability): https://www.swebench.com/ and https://livecodebench.github.io/
- **Provider Model Cards**: OpenAI (GPT-4o / GPT-4.1), Anthropic (Claude 4 Opus & Sonnet, 3.5 Haiku), Google DeepMind (Gemini 2.5 Pro & Flash), Mistral AI, DeepSeek (R1 & V3), Meta Llama 3.3 / 4 on Groq.

## Tier Thresholds Used in `src/lib/models.ts`
| Quality Requirement | Chat | Classification | Summarisation | Code | RAG/Q&A | Agentic |
|---|---:|---:|---:|---:|---:|---:|
| `must_stay_frontier` | >= 93 | >= 94 | >= 93 | >= 94 | >= 93 | >= 93 |
| `good_enough` | >= 86 | >= 88 | >= 88 | >= 87 | >= 88 | >= 86 |
| `cheapest_that_works` | >= 76 | >= 83 | >= 80 | >= 78 | >= 80 | >= 78 |

## Judgment Notes
- **Classification & Extraction**: Small and mid-tier models (`GPT-4o mini`, `Gemini 2.5 Flash`, `Mistral Small 3`, `Llama 4 Scout 17B`) score close to frontier models on structured JSON tagging/classification, so `cheapest_that_works` aggressively downgrades these workloads.
- **Code & Agentic Multi-Step**: Tool-calling reliability and multi-file reasoning degrade noticeably on 8B-class models, so `agentic` and `code` thresholds are stricter and smart-routing easy-share splits are conservative (`20%` for agentic, `25%` for code vs. `65%` for classification).
- **DeepSeek V3 Off-Peak**: Treated as a small/budget tier option for cost-sensitive batchable or off-peak workloads; its quality is slightly discounted vs. standard V3 to account for scheduling constraints.
