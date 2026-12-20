# Unit Economics — TokenTrim Lead Engine for Meterline

## 1. Customer Value (ACV, Gross Margin, and LTV)
Target converted customer: a Seed/Series A B2B SaaS team spending **$8,000/month** (`$96,000/yr`) at list prices before optimization.
- **Post-Optimization Contract Size:** After implementing self-serve model/caching tweaks (trimming raw waste by ~35–40%) and routing remaining + expanding production volume (`$5,000/month` list equivalent) through Meterline, the customer signs an annual **Meterline Committed Capacity & Smart Routing** agreement at **$4,000/month net billed (`$48,000 ARR`)**, capturing their flat 20% committed discount.
- **Meterline Gross Margin:** Meterline purchases pooled enterprise token commitments across OpenAI, Anthropic, Google, and Groq at an average **36% wholesale discount** off list price and passes **20%** to the customer—earning a **20% net spread on billed capacity** (`($4,000 - $3,200) / $4,000`) plus **5% high-margin routing gateway fee mix**, yielding a **25% blended Gross Margin** (**`$1,000/month` or `$12,000/year` gross profit per customer**).
- **Retention & LTV:** Assuming an **18-month average net customer lifetime** (balancing startup churn against token volume growth), each converted customer generates **`$72,000` cumulative revenue** and **`$18,000` Gross-Profit LTV**.

## 2. CAC by GTM Channel (Including Fully-Loaded Engineering Time)
Even with `$0` paid ad spend in Month 1, engineering outreach time is not free. Valuing technical GTM time at **`$60/hour`** fully loaded:

| Channel (`GTM.md`) | Monthly Cost | Monthly Output | Paid Logos / Mo | CAC |
|---|---|---|---|---|
| **1. GitHub Teardown + `/r/[id]` Outreach** | 12 hrs (`$720`) | 25 high-intent reports | ~0.75 | **`$960`** |
| **2. Show HN & Technical Benchmarks** | 16 hrs (`$960`) | 90 completed reports | ~1.20 | **`$800`** |
| **3. Viral `/r/[id]` + `/api/og` Slack Loop** | `$60` infra | 35 peer-shared reports | ~0.50 | **`$120`** |
| **4. Gateway Benchmark + `+2%` Credit Referral** | `$80/mo` × 6m (`$480`) | Warm peer referral | ~1.00 | **`$480`** |

**Scaled Blended CAC (Months 6–18):** As free founder channels saturate and Meterline adds outbound SDRs + developer newsletter sponsorships, blended **CAC rises to `$2,400`**—yielding a **7.5x LTV:CAC** (`$18,000 / $2,400`) and a **2.4-month gross-profit payback**.

## 3. Required Funnel Conversion Rates (`Report → Call → Paying`)
- **Profitability Floor (3:1 LTV:CAC ceiling = `$6,000` max CAC):** At a scaled fully-loaded cost of **`$15` per completed TokenTrim report** (amortizing content, sponsorships, and API/hosting), end-to-end `completed report → paying customer` conversion only needs to exceed **`0.25%` (1 in 400 reports)** to clear a 3:1 LTV:CAC hurdle.
- **Target Operating Funnel (`1.6%` end-to-end):**
  1. **1,000 Completed Reports** → **25% qualify as High-Savings (`> $1,000/mo`)** = `250` qualified stacks.
  2. **Report → Call Booked (`8.0%` of all reports / `32%` of high-savings reports):** `80` architecture & capacity calls booked.
  3. **Call Booked → Paying Customer (`20%` close rate):** **`16` paying customers** (`1.6%` overall report-to-paid conversion).
  - At `$15`/report (`$15,000` total acquisition spend for 1,000 reports) + `$23,400` AE/founder sales call time (`80` calls × `$292`), 16 customers cost **`$2,400` blended CAC** against **`$18,000` GP-LTV**.

## 4. Path to $1M ARR in 18 Months (The Math)
- **Active Customers Needed:** `$1,000,000 ARR ÷ $48,000 ACV` = **`20.8` → `21` active paying customers** (`$1,008,000 ARR`).
- **Gross Logos Needed (Accounting for Churn):** Assuming **20% annualized logo churn** across the 18-month ramp (~5 churned customers), Meterline must close **`26` gross customers** over 18 months (**`1.44` new customers/month** on average—ramping from `0.5/mo` in Months 1–6 to `2.2/mo` in Months 13–18).
- **Backward Funnel Math over 18 Months:**
  - `26` gross customers ÷ `20%` call-to-close = **`130` sales calls booked** (~`7.2` calls/month).
  - `130` calls ÷ `8.0%` report-to-call = **`1,625` completed TokenTrim reports** (~`90` completed reports/month).
  - `1,625` reports ÷ `35%` visitor-to-report completion = **`4,643` targeted engineering visitors** (~`258` qualified visitors/month).
- **Three Assumptions That Must Hold True:**
  1. **ACV stays >= `$48k/yr`** by filtering `< $50/mo` hobbyists out of sales calls via conditional CTAs.
  2. **Wholesale spread holds >= 20% net** as usage elasticity offsets per-token price cuts.
  3. **Integration takes < 15 minutes** via an OpenAI-compatible base URL swap.
