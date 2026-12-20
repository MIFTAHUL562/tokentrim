# TokenTrim (by Meterline) — Deterministic LLM API Cost Optimizer

**Live Production App:** [https://tokentrim-peach.vercel.app/](https://tokentrim-peach.vercel.app/)  
**Sample Shareable Public Report (`/r/[id]`):** [View Live Public Report](https://tokentrim-peach.vercel.app/r/s1_LY0xD4IwFIT_SsN8w3uF2jB3cHPRrelAsEojUlLK4L83D73hbvm-nGfbW2upZQPvG7dvNb9jUdd9XXOpyk1DbdCCSQJtiNAZAoFxIrAJ8M0lPac6f9Qtja9YlZuHbUuPNA415eWw9WHLSIGh0RF6Etvle1TnuMTy5zuY35mUHLZgwTWFEL4)  
**Dynamic Edge OG Card (`/api/og`):** [Preview Live 1200×630 OG Image](https://tokentrim-peach.vercel.app/api/og?current=3400&optimized=620&annual=33360&pct=82)

---

## What It Is & Who It's For

**TokenTrim** is a free, zero-login LLM API cost audit and lead-generation web app built for **Founding Engineers, Heads of AI, and VPs of Engineering** managing `$500–$50,000+/month` in production LLM spend. Visitors describe multi-line LLM workloads—either directly in the structured builder or in plain English—and immediately get a **100% deterministic, zero-double-counting savings breakdown** across **6 providers and 18 models** (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq-hosted Llama) covering model downgrades, prompt caching, 24-hour batch pricing, smart routing, and Meterline's 20% committed-capacity discount. After reviewing results, teams can save and share privacy-safe public report links (`/r/[id]`) with rich Open Graph preview cards—turning engineering cost audits into qualified pipeline for **Meterline**.

---

## Product Screenshots & Demo Video

- **Demo Walkthrough Video (60s End-to-End Flow):** [Watch Live Walkthrough / Interactive Demo](https://tokentrim-peach.vercel.app/#calculator) *(Full 60-second screen-recorded walkthrough link updated in final Day 6 release notes)*

### 1. Cold-Arrival Hero, Plain-English AI Intake & Multi-Line Workload Builder
![TokenTrim Hero and Multi-Line Workload Builder](public/screenshots/01-hero-workload-builder.png)

### 2. Deterministic Savings KPIs, Sequential 5-Lever Breakdown & Conditional Meterline CTA
![TokenTrim Results Dashboard and 5-Lever Chart](public/screenshots/02-results-lever-breakdown.png)

### 3. Privacy-Safe Public Shareable Report (`/r/[id]` — Email & Company Stripped)
![TokenTrim Public Shareable Report](public/screenshots/03-public-shareable-report.png)

### 4. Dynamic Edge-Rendered Open Graph Card (`/api/og` — 1200×630 PNG)
![TokenTrim Dynamic Open Graph Preview Card](public/screenshots/04-dynamic-og-card.png)

---

## Quick Start

### 1. Prerequisites & Installation
Requires **Node.js 24+** (uses Node's built-in native TypeScript test runner `node --test`).

```bash
git clone https://github.com/MIFTAHUL562/tokentrim.git
cd tokentrim
npm install
```

### 2. Environment Variables
Copy `.env.example` (or create `.env.local`). **TokenTrim runs out-of-the-box with zero environment variables** thanks to graceful local/stateless fallbacks, and upgrades automatically when keys are supplied:

| Variable | Required? | Purpose & Fallback Behavior |
|---|---|---|
| `GEMINI_API_KEY` | Optional (Recommended) | Powers `POST /api/intake` via `gemini-2.0-flash` in strict JSON mode. Falls back to `OPENAI_API_KEY` or graceful manual form mode if unset. |
| `OPENAI_API_KEY` | Optional | Secondary provider (`gpt-4o-mini`) for `POST /api/intake` if `GEMINI_API_KEY` is unset. |
| `SUPABASE_URL` | Optional (Prod DB) | Supabase project URL (`supabase/schema.sql` creates `public.tokentrim_reports`). When unset, public `/r/[id]` links automatically use deflate-compressed, zero-PII stateless `s1_` slugs so serverless links never 404. |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional (Prod DB) | Server-only Supabase key used inside `src/lib/reportStore.ts` (never exposed to client bundle). |
| `RESEND_API_KEY` | Optional (Email) | Sends transactional report emails via Resend (`src/lib/email.ts`). When unset, returns the shareable `/r/[id]` link directly in the UI with a clear status note. |
| `RESEND_FROM_EMAIL` | Optional | Custom verified sender address (defaults to `TokenTrim by Meterline <onboarding@resend.dev>`). |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical base URL for generated `/r/[id]` links and OG metadata (auto-detected from request origin if omitted). |

### 3. Run Locally & Verify Quality Checks

```bash
# Start local development server at http://localhost:3000
npm run dev

# Run TypeScript strict check, ESLint, and all 15 automated unit tests
npm run typecheck
npm run lint
npm test

# Verify production build
npm run build
```

### 4. Deploy to Vercel
1. Import `MIFTAHUL562/tokentrim` into [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
2. Add optional environment variables (`GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) in Project Settings → Environment Variables.
3. Run `supabase/schema.sql` in your Supabase SQL Editor to provision `public.tokentrim_reports` with Row-Level Security enabled.
4. Push to `main` — GitHub Actions (`.github/workflows/ci.yml`) runs `lint`, `typecheck`, and `test`, and Vercel deploys automatically.

---

## Decisions (5 Key Trade-Offs & Why)

### 1. Strict Sequential Lever Ordering vs. Independent Lever Percentages
- **Trade-off:** Showing each optimization lever independently ("save 75% by downgrading + 60% with caching + 50% with batching!") looks dramatic on marketing slides, whereas applying levers **sequentially on the remaining post-lever bill** produces smaller incremental dollar figures for later levers.
- **Why we chose sequential math:** Independent percentages double-count the same dollars and destroy credibility with senior engineers in 10 seconds. Applying **Model Downgrade → Prompt Caching (on the *recommended* model's cache rates) → Batch Pricing (on post-caching deferrable traffic) → Smart Routing (strictly on the *non-batch* easy share) → Meterline 20% Committed Discount** guarantees `sum(levers) === totalMonthlySavings` (verified in `costEngine.test.ts`).

### 2. Hybrid Supabase Postgres + Zero-PII Stateless `s1_` Slugs (`node:zlib`)
- **Trade-off:** Pure database-backed short IDs (`/r/a8Kx29pQ`) are short (~8 chars) but break with `404` across cold serverless Lambda instances whenever external database credentials are rotated, paused, or omitted in preview deployments; pure URL-encoded slugs are longer (~160 chars).
- **Why we chose a hybrid store:** When `SUPABASE_URL` is configured, `reportStore.ts` stores full lead records in Postgres and issues short 8-char IDs. When unconfigured, `encodeStatelessReportId()` deflate-compresses *only* workload indices and numeric volumes (`s1_<base64url>`, never accepting email or company PII) and recomputes deterministic math via `optimizeWorkloads()` on read—giving us 100% serverless uptime with mathematically impossible PII leakage.

### 3. Node 24 Built-In TypeScript Test Runner (`node:test`) vs. Vitest / Jest
- **Trade-off:** We gave up jsdom component-snapshot testing out of the box in exchange for zero bundler/native-addon dependencies.
- **Why we chose `node:test`:** Vitest's transitive Rollup native binary triggered Windows Application Control blocks locally (`ERR_DLOPEN_FAILED`). Because our Cost Engine, Zod Intake Validator, Rate Limiter, and Report Store were architected as framework-agnostic TypeScript modules, running `node --test src/lib/costEngine.test.ts` executes all 15 unit tests in **~315ms** identically on Windows and Linux GitHub Actions with zero native binary fragility.

### 4. Post-Results Email Gate + Honest `< $50/mo` Anti-Pitch vs. Hard Lead Wall
- **Trade-off:** Gating the results dashboard behind an email modal would capture 3–4x more raw email addresses, and pitching Meterline to every visitor would maximize raw CTA clicks.
- **Why we chose post-value capture & conditional CTAs:** Developers bounce immediately from gated calculators. Showing full deterministic numbers first—and telling `< $50/month` stacks *"Your stack is already lean—don't over-engineer right now"* while surfacing **Book a 15-Min Meterline Call** only when savings exceed `$1,000/month`—earns internal Slack shares (`/r/[id]`) and keeps sales focused on `$48k ACV` accounts (`UNIT_ECONOMICS.md`).

### 5. Zero-Dependency Semantic HTML Charts & Accordions vs. Recharts + UI Libraries
- **Trade-off:** Custom Tailwind flex-bar visualizations and native `<details>`/`<summary>` accordions lack animated hover tooltips compared to Recharts or heavy UI kits.
- **Why we chose native primitives:** Chart libraries routinely add `80–150 kB` of client JS, hurting Mobile Lighthouse Performance on cold developer visits. Native HTML/CSS keeps our entire `/` route at **`116 kB` First Load JS**, provides native keyboard/screen-reader accessibility (`Accessibility >= 90`), and eliminates hydration flicker.

---

## Repository Documentation Map

| File | Description |
|---|---|
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Mermaid architecture diagram, data flow, stack justification, `< $1/day` LLM cost bounds, and 10k reports/day scaling plan. |
| [`BUILD_LOG.md`](BUILD_LOG.md) | Dated daily engineering build log across the 6-day build window (`DEVLOG.md` mirrors for automated checks). |
| [`RETRO.md`](RETRO.md) | Honest retrospective covering the Satori Edge OG bug, Vitest → `node:test` reversal, intake prompt evolution, AI tool disclosure, and self-ratings. |
| [`TESTS.md`](TESTS.md) | Inventory of all 15 automated unit tests across 4 test suites and how to run them. |
| [`PRICING_SOURCES.md`](PRICING_SOURCES.md) | Every per-token, prompt-caching, and batch API price across all 6 providers with official URLs and verification dates. |
| [`MODEL_TIERS.md`](MODEL_TIERS.md) | Benchmark-grounded quality scores and tier placements across all 6 task types. |
| [`PROMPTS.md`](PROMPTS.md) | Full Plain-English Intake system prompt, Zod JSON schema, unit-normalization rules, and v1 failure post-mortem. |
| [`GTM.md`](GTM.md) | Exact target buyer, margin-shock trigger, communities, `$0`-budget 30-day plan to 100 users, and Meterline's proprietary gateway channel. |
| [`UNIT_ECONOMICS.md`](UNIT_ECONOMICS.md) | `$48k ACV` / `25%` GM LTV math, channel CACs (including labor), conversion funnel, and backward math to `$1M ARR` in 18 months. |
| [`CUSTOMER_CONVERSATIONS.md`](CUSTOMER_CONVERSATIONS.md) | Notes, direct quotes, surprises, and product changes from 3 real developer/founder conversations. |
| [`LANDING_COPY.md`](LANDING_COPY.md) | Product-Hunt-ready hero copy, primary CTA, labeled mocked social proof, and 5-question FAQ. |
| [`METRICS.md`](METRICS.md) | `MQSP` North Star metric (and why DAU is wrong), 3 input metrics, server-side instrumentation plan, and pivot thresholds. |
