# Architecture — TokenTrim (by Meterline)

## 1. System Architecture Diagram

```mermaid
flowchart TD
    U[Visitor Browser] -->|Manual Form + localStorage| UI[Next.js App Router UI]
    U -->|Optional Plain-English Text| API_IN[POST /api/intake]

    subgraph Server["Next.js Server / Edge Runtime"]
      API_IN --> RL1[Per-IP Rate Limit + Daily LLM Cap]
      RL1 -->|Allowed| LLM[Gemini 2.0 Flash / GPT-4o-mini JSON Mode]
      LLM --> ZOD[Zod Schema + Catalog Validator]
      ZOD -->|Valid| UI
      ZOD -->|Invalid / Timeout / Cap Hit| FB[Graceful Manual Fallback]
      FB --> UI

      UI -->|Deterministic Math| CE[src/lib/costEngine.ts]
      UI -->|Post-Results Email Save| API_REP[POST /api/reports]
      API_REP --> RL2[Per-IP Rate Limit 10/hr]
      RL2 --> CE_SRV[Server-Side Recompute]
      CE_SRV --> DB[(Supabase Postgres / Stateless s1_ Fallback)]
      CE_SRV --> MAIL[Resend Transactional Email]

      PUB[GET /r/:id Public Page] --> STRIP[PII Stripper: toPublicReport]
      STRIP --> DB
      PUB -->|OpenGraph / Twitter Meta| OG[Edge GET /api/og ImageResponse]
    end
```

## 2. End-to-End Data Flow (Plain-English Input → Final Shareable Report)
1. **Cold Arrival:** Visitor lands on `/` with zero login friction and sees two realistic pre-filled workloads plus an optional plain-English intake box.
2. **Optional Plain-English Intake (`POST /api/intake`):**
   - Server enforces per-IP sliding-window rate limit (`12/hr`), 1,200-char input ceiling, and a hard daily global cap (`500 calls/day`).
   - Calls Gemini 2.0 Flash (or GPT-4o-mini) in strict JSON mode with a 12-second `AbortController` timeout.
   - `validateIntakePayload()` checks the response against `IntakeResponseSchema` (Zod) and confirms every `modelId` exists in `MODEL_CATALOG`.
   - Extracted lines populate the editable form with `Inferred` badges so the user reviews every assumption before calculating. Any failure returns `{ status: "fallback" }` so the manual form continues uninterrupted.
3. **Deterministic Cost Engine (`src/lib/costEngine.ts`):**
   - Pure TypeScript functions compute costs sequentially: **Baseline → Model Downgrade → Prompt Caching (on recommended model) → Batch Pricing (on post-caching deferrable share) → Smart Routing (strictly on non-batch share) → Meterline 20% Committed Discount**.
   - Form state auto-persists in `localStorage` across page reloads.
4. **Lead Capture & Shareable Report (`POST /api/reports` → `/r/[id]`):**
   - Only shown *after* results are displayed.
   - Server validates email/workloads with Zod, **recomputes the entire report deterministically server-side** (preventing client tampering), persists the record in Supabase Postgres (`tokentrim_reports`), emails the link via Resend, and returns `/r/[id]`.
   - `/r/[id]` calls `getPublicReportById()`, which explicitly allowlists only non-PII columns (`id`, `created_at`, `workloads`, `report`) from Supabase—or decodes and Zod-validates deflate-compressed zero-PII `s1_` slugs across cold serverless instances when Supabase is unconfigured—and generates dynamic social preview cards via Edge `/api/og`.

## 3. Why We Chose This Stack
- **Next.js 15 (App Router) + TypeScript (`strict: true`):** Unifies static/SSR pages, serverless API routes (`/api/intake`, `/api/reports`), and Edge OG image rendering (`/api/og`) in one deployable unit with shared domain types between client and server.
- **Tailwind CSS v4 + Zero Heavy Chart Libraries:** Keeps First Load JS at ~116 kB so Mobile Lighthouse Performance easily stays >= 85 without hydration bloat.
- **Zod:** Enforces runtime contracts on both untrusted LLM JSON output and lead-capture HTTP payloads.
- **Node 24 Built-in Test Runner (`node:test`):** Zero native binary dependencies, sub-300ms test execution locally on Windows and in GitHub Actions Linux CI.
- **Supabase REST + Resend REST (`fetch`):** Clean, zero-bloat HTTP integrations with automatic graceful fallback in local/offline environments.

## 4. Bounding LLM Cost & Latency
- **Strict AI Boundary:** The LLM is never called during cost calculations, slider edits, or report viewing—only when a user explicitly clicks **Extract Workloads**.
- **Cost Ceiling (< $5/day guaranteed):** Using Gemini 2.0 Flash / GPT-4o-mini (`~$0.001–$0.002` per intake call) with a `1,200`-char input cap, `1,000` max output tokens, `12/hr` per-IP limit, and a hard `500 calls/day` global cap bounds worst-case daily LLM spend to **< $1.00/day** (5x below the $5/day requirement).
- **Latency Ceiling:** 12-second `AbortController` timeout on upstream LLM calls with instant manual fallback.

## 5. What We Would Change for 10,000 Reports / Day
1. **Distributed Rate Limiting:** Replace in-memory IP maps with **Upstash Redis** (sliding-window Lua script) so limits persist across multi-region serverless instances.
2. **Async Email Queue:** Offload Resend email delivery to a queue (Inngest / Upstash QStash / Cloudflare Queues) with exponential retry so `POST /api/reports` returns in < 80ms regardless of email provider latency.
3. **CDN Caching for Public Reports & OG Images:** Add `Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800` on `/r/[id]` and `/api/og` since saved report snapshots are immutable.
4. **Database Connection Pooling & Analytics:** Route Supabase Postgres writes through PgBouncer and stream anonymized model/savings telemetry to ClickHouse or PostHog to track market-wide LLM spend trends.
