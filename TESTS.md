# Automated Test Suite

## How to Run Tests

```bash
npm test
```

*(Runs Node 24's built-in TypeScript test runner: `node --test src/lib/costEngine.test.ts`, executing all 15 tests across 4 suites in ~330ms. Also executed automatically on every push to `main` via `.github/workflows/ci.yml`.)*

## Test Inventory (`src/lib/costEngine.test.ts` — 15 Tests Total)

### Suite 1: TokenTrim Deterministic Cost Engine (7 Tests)
| # | Test Name | What It Verifies |
|---|---|---|
| 1 | `supports at least 6 providers with flagship, mid, and small models each` | Confirms `MODEL_CATALOG` contains >= 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq) and every provider includes `flagship`, `mid`, and `small` tiers. |
| 2 | `calculates exact baseline monthly cost from published per-1M token prices` | Verifies exact token-cost math (`100k * 2000 in + 100k * 500 out` on GPT-4o = `$1,000.00`). |
| 3 | `never double-counts savings across sequential levers (sum of levers equals total savings)` | **Core anti-double-counting proof:** verifies `sum(downgrade + caching + batch + routing + committed) == totalMonthlySavings` and `current - totalSavings == finalOptimizedCost` within `$0.05` rounding tolerance. |
| 4 | `never recommends a model more expensive than the current model` | Confirms an already ultra-cheap model (`Llama 3.1 8B`) stays put with `$0` downgrade savings. |
| 5 | `applies prompt caching strictly on the recommended model (not the replaced model)` | Confirms caching savings are bounded by `afterDowngradeCost` rather than the replaced flagship model's price. |
| 6 | `triggers high_savings CTA above $1,000/mo and already_efficient CTA below $50/mo` | Verifies conditional CTA tiers (`high_savings` vs. `already_efficient`) and Meterline's `20%` committed-capacity discount rate. |
| 7 | `returns up to 3 top model comparison options sorted by monthly cost` | Confirms per-line Top-3 comparison tables are sorted ascending by monthly cost. |

### Suite 2: Plain-English LLM Intake Schema Validator (3 Tests)
| # | Test Name | What It Verifies |
|---|---|---|
| 8 | `accepts a valid structured LLM workload response and preserves inferredFields` | Confirms valid structured JSON passes Zod validation and keeps `inferredFields` intact for UI badges. |
| 9 | `rejects hallucinated or unknown model IDs from LLM output` | Blocks fake/hallucinated model IDs (`openai-gpt-9-ultra-fake`) so graceful manual fallback triggers cleanly. |
| 10 | `rejects out-of-range numeric values (e.g. negative requests or >100% batch share)` | Blocks negative request counts and invalid percentage shares (`1.5`). |

### Suite 3: Abuse Protection & Rate Limiting (2 Tests)
| # | Test Name | What It Verifies |
|---|---|---|
| 11 | `enforces per-IP sliding window rate limits and returns retryAfterSeconds` | Verifies sliding-window IP throttling blocks excess calls with valid `Retry-After` seconds. |
| 12 | `enforces hard daily LLM call cap to keep spend strictly under $5/day` | Verifies global daily cap (`500 calls/day`, `< $1/day`) blocks excess calls and resets cleanly on the next UTC date. |

### Suite 4: Public Shareable Report Privacy & Stateless Resilience (3 Tests)
| # | Test Name | What It Verifies |
|---|---|---|
| 13 | `strips email, companyName, role, and spendBand from public report payloads` | Proves `toPublicReport()` strips all private lead PII before rendering `/r/[id]`. |
| 14 | `round-trips stateless serverless report IDs across cold instances with zero PII` | Proves `encodeStatelessReportId` / `decodeStatelessReportId` reconstructs multi-line public reports deterministically across stateless serverless Lambdas without storing PII. |
| 15 | `rejects corrupted or tampered stateless report IDs safely` | Confirms malformed or tampered `s1_` slugs safely return `null` (triggering a clean Next.js `404`). |
