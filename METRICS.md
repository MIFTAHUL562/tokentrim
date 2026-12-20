# Product Metrics — TokenTrim

## 1. North Star Metric (Why Not DAU?)
**North Star Metric:** **Monthly Qualified Savings Pipeline (`MQSP`)** — the number of unique completed reports per month uncovering **>= `$1,000/month`** in deterministic savings where the user either **saves/shares their `/r/[id]` report** (with a non-disposable email) or **clicks through to book a Meterline capacity/routing review**.

**Why Daily Active Users (DAU) is wrong:** TokenTrim is an episodic B2B diagnostic and lead-generation asset, not a daily consumer habit app. A VP of Engineering audits LLM unit economics 2–4 times per year—after a feature launch, a billing spike, or a major model release. Optimizing for DAU would incentivize noisy dark patterns instead of high-intent `$48k ACV` commercial pipeline for Meterline.

## 2. Three Input Metrics Driving the North Star
1. **Audit Completion Rate (`completed_calculations / unique_landing_visitors`, Target: `>= 35%`):** Measures top-of-funnel friction across both Plain-English AI Intake and the manual multi-line builder. If visitors bounce before seeing numbers, intake latency or form complexity is too high.
2. **High-Savings Stack Share (`reports_over_1000_monthly_savings / completed_calculations`, Target: `>= 25%`):** Measures GTM channel quality. High traffic with `$12/mo` hobbyist bills produces vanity pageviews and zero Meterline revenue.
3. **Internal Champion Action Rate (`(saved_reports + share_link_copies + meterline_cta_clicks) / high_savings_reports`, Target: `>= 30%`):** Measures whether technical buyers trust our sequential, non-double-counted math enough to paste the `/r/[id]` link into their company's `#eng-infra` Slack channel or talk to Meterline.

## 3. What We Would Instrument First
Before adding client-side analytics scripts (which **40%+ of developers block** with uBlock Origin or Brave), we would instrument **four lightweight, zero-PII server-side structured events** across Next.js route handlers and lightweight beacon endpoints:
1. `intake_attempt` (`status: "parsed" | "fallback"`, `latency_ms`, `inferred_field_count`) on `POST /api/intake`.
2. `report_computed` (`workload_count`, `cta_tier: "high_savings" | "moderate_savings" | "already_efficient"`, `top_lever`) when results render.
3. `report_saved` (`cta_tier`, `spend_band`, `storage_backend`) on `POST /api/reports`.
4. `champion_handoff` (`action: "book_meterline_call" | "copy_share_url" | "public_report_viewed"` on `GET /r/[id]`).

## 4. Pivot Threshold (What Number Makes Us Change Direction)
If after **300 completed reports** from targeted developer channels (Show HN, GitHub teardowns, LLM engineering Slacks):
- **Fewer than `8%` of completed reports uncover `>= $500/month` in savings**, we have a **channel/ICP problem** and would immediately stop broad developer community posts in favor of direct outbound to Series A SaaS companies hiring AI Engineers.
- Conversely, if **`>= 25%` of reports uncover `>= $1,000/month` in savings**, **fewer than `3%` of those high-savings users save/share their report or click the Meterline CTA**, engineers don't trust self-estimated token assumptions—and we would pivot the primary intake from manual/text estimation to a **1-click OpenAI / Anthropic billing CSV upload** that audits exact historical invoice lines.
