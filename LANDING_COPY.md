# Landing Copy — TokenTrim (by Meterline)

## Hero Section
- **Headline (9 words — <= 10 words):**
  > Cut your LLM API bill without cutting quality.
- **Subheadline (23 words — <= 25 words):**
  > Find exact, zero-double-counting savings across 6 LLM providers—from model downgrades, prompt caching, batch pricing, and smart routing—in 60 seconds.
- **Primary CTA:**
  > Calculate Exact Savings →

## Social Proof Block *(Labeled as Mocked)*
- *"We were sending 180k nightly classification jobs to Claude Opus. Switching to Gemini 2.5 Flash + batch cut that single pipeline by 94% in one afternoon."* — Head of Engineering, Series A SaaS *(Mocked)*
- *"Most calculators double-count caching on top of the old model. TokenTrim was the first breakdown our CFO and Staff Engineers actually trusted."* — Co-Founder & CTO, B2B AI Tool *(Mocked)*
- *"Turning on prompt caching for our 4,000-token system prompt alone saved $1,400/month without touching model quality."* — Staff ML Engineer, Support Automation *(Mocked)*

## Frequently Asked Questions (5 Real Questions)

1. **Is my data stored?**
   No—unless you explicitly click "Save Report" after viewing your results. Your workload inputs stay strictly in your browser's `localStorage`. If you save a report, your email and company name are stored privately in our database and stripped from the public shareable `/r/[id]` URL.

2. **How accurate is this?**
   Every per-token, prompt-caching, and 24-hour batch price is sourced directly from official OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq pricing pages (checked Dec 2026). Savings are computed deterministically in strict sequential order so levers are never double-counted.

3. **Do you use AI to calculate my cost savings?**
   Never. An LLM is used only as an optional parser to turn your plain-English description into editable workload fields (validated with Zod). All pricing math, model tier matching, and savings breakdowns run in 100% deterministic, unit-tested TypeScript.

4. **Why do you assume a 20% Meterline committed-capacity discount?**
   Meterline aggregates committed-use LLM capacity across providers and passes a flat 20% discount on top of your post-optimization bill. We show it as the final, separate lever so you can see both what you save on your own and what Meterline adds on top.

5. **What happens if my stack is already cost-efficient?**
   We tell you honestly. If your estimated monthly savings are under $50/month, TokenTrim will not invent fake savings—instead, you can opt in to price-drop alerts for the models you already run.
