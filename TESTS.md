# Automated Test Suite

## How to Run Tests

```bash
npm test
```

*(Runs Node's built-in test runner: `node --test src/lib/costEngine.test.ts`, executing all 13 tests in < 350ms. Also executed automatically on every push to `main` via `.github/workflows/ci.yml`.)*

## Test Inventory (`src/lib/costEngine.test.ts` — 13 Tests Total)

### Suite 1: TokenTrim Deterministic Cost Engine (7 Tests)
| # | Test Name | What It Verifies |
|---|---|---|
| 1 | `supports at least 6 providers with flagship, mid, and small models each` | Confirms `MODEL_CATALOG` contains >= 6 providers and every provider includes `flagship`, `mid`, and `small` tiers. |
| 2 | `calculates exact baseline monthly cost from published per-1M token prices` | Verifies exact formula (`100k * 2000 in + 100k * 500 out` on GPT-4o = `$1,000.00`). |
| 3 | `never double-counts savings across sequential levers (sum of levers equals total savings)` | **Core anti-double-counting proof:** verifies `sum(downgrade + caching + batch + routing + committed) == totalMonthlySavings` and `current - totalSavings == finalOptimizedCost` within `$0.05` rounding tolerance. |
| 4 | `never recommends a model more expensive than the current model` | Confirms an already ultra-cheap model (`Llama 3.1 8B`) stays put with `$0` downgrade savings. |
| 5 | `applies prompt caching strictly on the recommended model (not the replaced model)` | Confirms caching savings never exceed `afterDowngradeCost`. |
| 6 | `triggers high_savings CTA above $1,000/mo and already_efficient CTA below $50/mo` | Verifies conditional CTA tiers (`high_savings` vs. `already_efficient`) and Meterline's `20%` discount rate. |
| 7 | `returns up to 3 top model comparison options sorted by monthly cost` | Confirms Top-3 option tables are sorted ascending by monthly cost. |

### Suite 2: Plain-English LLM Intake Schema Validator (3 Tests)
| # | Test Name | What It Verifies |
|---|---|---|
| 8 | `accepts a valid structured LLM workload response and preserves inferredFields` | Confirms valid JSON passes Zod validation and keeps `inferredFields` intact for UI badges. |
| 9 | `rejects hallucinated or unknown model IDs from LLM output` | Blocks fake/hallucinated model IDs (`openai-gpt-9-ultra-fake`) so fallback triggers cleanly. |
| 10 | `rejects out-of-range numeric values (e.g. negative requests or >100% batch share)` | Blocks negative request counts and invalid percentage shares. |

### Suite 3: Abuse Protection & Rate Limiting (2 Tests)
| # | Test Name | What It Verifies |
|---|---|---|
| 11 | `enforces per-IP sliding window rate limits and returns retryAfterSeconds` | Verifies sliding-window IP throttling blocks excess calls with valid `Retry-After`. |
| 12 | `enforces hard daily LLM call cap to keep spend strictly under $5/day` | Verifies global daily cap (`500 calls/day`) blocks excess calls and resets cleanly on the next UTC date. |

### Suite 4: Public Shareable Report Privacy (1 Test)
| # | Test Name | What It Verifies |
|---|---|---|
| 13 | `strips email, companyName, role, and spendBand from public report payloads` | Proves `toPublicReport()` removes all private lead PII before rendering `/r/[id]`. |
