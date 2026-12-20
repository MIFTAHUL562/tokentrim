# Go-To-Market Plan — TokenTrim (for Meterline)

## 1. Exact Target User
Our primary buyer persona is a **Founding Staff Engineer, Head of AI, or VP of Engineering at a post-Seed to Series A B2B SaaS company (12–45 employees)** spending **$3,000–$25,000/month** across OpenAI and Anthropic APIs. They shipped v1 fast on `gpt-4o` or `claude-sonnet-4`/`claude-opus-4` to hit product-market fit, own infrastructure margin directly, and do not yet have a dedicated ML platform team.

## 2. Trigger Event & Search Intent
They do not wake up wanting a calculator; they react to a **margin shock**:
- **Trigger moment:** Monthly OpenAI/Anthropic billing jumps 2.5x–4x right after moving an AI workflow (ticket triage, document extraction, sales call summarization) from design-partner beta to all paying accounts, or a founder flags gross margin slipping below 65% ahead of a board update.
- **Exact search queries:** `"reduce anthropic claude api bill"`, `"gpt-4o vs gemini 2.5 flash production quality"`, `"anthropic prompt caching real savings calculator"`, `"openai batch api 50% discount calculator"`, and `"llm router cheaper model fallback"`.

## 3. Where They Spend Time Online
- **Communities & Slacks:** Hacker News (`news.ycombinator.com`), `r/LocalLLaMA` and `r/LLMDevs`, Latent Space Discord (`#ai-in-prod`), and MLOps Community Slack (`#llm-ops`).
- **Newsletters & Blogs:** Simon Willison's Weblog, Latent.Space newsletter, Pragmatic Engineer, Pointer.io, and Ben's Bites.
- **X / Twitter Engineering Graph:** Followers and reply threads of `@simonw`, `@swyx`, `@hamelhusain`, `@EugeneYan`, and `@GergelyOrosz` whenever provider price cuts drop.

## 4. 30-Day Plan to Reach the First 100 Users ($0 Paid Budget)
1. **Days 1–6 — Pre-Built Teardown Outreach (25 users):** Search public GitHub repositories (`language:TypeScript` / `Python`) calling `claude-opus-4`, `claude-sonnet-4`, or `gpt-4o` inside batch loops or static system prompts without `cache_control` or batch endpoints. Build a tailored TokenTrim `/r/[id]` report for 60 active startup repos and send founders a 3-line technical note with their pre-computed public report link—zero signup wall.
2. **Days 7–13 — Show HN & Anti-Double-Counting Benchmark Post (35 users):** Launch *"Show HN: TokenTrim – Deterministic LLM API cost audit across 6 providers (zero double-counting)"* paired with an open engineering write-up proving why naive calculators overstate savings by 35–50% when stacking caching on top of model downgrades.
3. **Days 14–22 — Internal Slack Viral Loop via `/r/[id]` OG Cards (25 users):** Engineers rarely have unilateral authority to swap production models; they paste links into `#eng-infra` or `#founders` Slack channels to justify sprint work. Every shared `/r/[id]` link renders a dynamic 1200×630 `/api/og` card showing exact `$XX,XXX / yr` savings and strips company PII, turning one champion into 2–3 peer visits.
4. **Days 23–30 — Price-Drop Hijacking & Long-Tail Comparison Threads (15+ users):** Whenever a provider updates pricing or someone posts an *"Our Claude bill hit $9k"* thread on X, HN, or `r/LLMDevs`, reply within two hours with an interactive `/r/[id]` breakdown of that exact workload rather than generic promotional links.

## 5. One Distribution Channel Only Meterline Could Use
**Live Gateway "Shadow Benchmark" & Capacity-Credit Referrals:** Because Meterline operates a real multi-provider routing gateway and wholesale committed-capacity pool, Meterline can publish weekly anonymized execution benchmarks (*"Across 1.8B tokens routed last week on Meterline, offloading easy classification turns from Sonnet 4 to Gemini 2.5 Flash-Lite cut median spend by 64% with <0.4% retry increase"*) directly inside customer invoices, plus give active gateway customers a referral `/r/[id]` link granting **+2% extra committed-capacity discount** for 90 days to both referrer and referee. A standalone calculator site without gateway telemetry or wholesale token inventory cannot offer verified routing execution data or capacity credits.

## 6. What Good Week-1 Numbers Look Like
- **350–500** unique landing visitors from Show HN + 60 GitHub teardown messages.
- **>= 35% completion rate:** **130–175** visitors run a custom multi-line stack audit.
- **>= 18% save/share rate:** **25–32** saved or copied `/r/[id]` reports.
- **3–5 qualified Meterline pipeline leads:** Teams uncovering **> $1,000/month** in savings who book an architecture/committed-capacity call.
