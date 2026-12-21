# Customer Conversations — TokenTrim

Notes from three real conversations conducted over WhatsApp on December 20–21, 2026, with developers and student builders using or evaluating LLM APIs. Direct quotes are preserved verbatim (with brief English translations in brackets where conversational Hinglish was used).

---

## Conversation 1 — S.K.
- **Role & Stage:** Computer Science Student Developer (Pre-production / Academic AI exploration)
- **Approximate Monthly LLM Spend:** `$0/month` (currently exploring APIs before deploying paid production workloads)
- **Direct Quotes:**
  1. *"Main abhi student hoon aur AI APIs ka production-level use nahi karta. Filhaal OpenAI, Gemini ya Claude par mera monthly usage aur expense zero hai."* [I am currently a student and don't use AI APIs at production scale yet. Right now my monthly usage and spend on OpenAI, Gemini, or Claude is zero.]
  2. *"Mera biggest doubt ye hai ki cheaper model par switch karne se response quality aur accuracy affect na ho. Prompt caching mein bhi data consistency ka concern hai."* [My biggest doubt is that switching to a cheaper model shouldn't hurt response quality and accuracy. With prompt caching I also worry about data consistency.]
  3. *"Website dekhkar first impression achha aaya. Interface simple aur easy to understand hai. Bas mujhe lagta hai ki estimated savings ke saath real-world accuracy aur quality comparison bhi clearly dikhana chahiye."* [My first impression of the website was good—the interface is simple and easy to understand. I just feel real-world accuracy and quality comparisons should be shown clearly alongside estimated savings.]
- **Most Surprising Insight:** Even a developer with `$0` current production spend immediately raised **prompt cache data consistency**—showing that developers often conflate LLM prefix caching with stale application-level response caching.
- **What Changed in TokenTrim:** Reinforced keeping explicit benchmark quality scores (`Quality XX/100`) and clear non-double-counting explanations visible on every workload recommendation card (`src/components/ResultsDashboard.tsx`) rather than showing dollar savings in isolation.

---

## Conversation 2 — A.K.
- **Role & Stage:** Student Developer building & testing AI side projects (Prototyping / Early Builder)
- **Approximate Monthly LLM Spend:** `$5–$10/month` (primarily OpenAI API, occasionally testing Google Gemini)
- **Direct Quotes:**
  1. *"Main student developer hoon. Mostly OpenAI API use karta hoon aur kabhi-kabhi Gemini bhi try karta hoon. AI projects aur testing ke liye use karta hoon. Mera monthly kharcha around $5–$10 hai."* [I am a student developer. I mostly use the OpenAI API and occasionally try Gemini for AI projects and testing. My monthly spend is around $5–$10.]
  2. *"Meri biggest concern output quality aur accuracy hai. Dar hai ki cheaper models use karne se results ki quality kam na ho jaye. Prompt caching implement karne aur usse actual savings kitni hogi, isko lekar bhi doubt hai."* [My biggest concern is output quality and accuracy—I fear cheaper models will degrade results. I also have doubts about implementing prompt caching and how much it actually saves.]
  3. *"Mera suggestion hai ki ismein different AI models ki pricing aur response quality compare karne ka feature hona chahiye. Saath hi, real examples ke through cost savings dikhani chahiye."* [My suggestion is to include pricing and response-quality comparisons across different AI models, and show cost savings through concrete real examples.]
- **Most Surprising Insight:** Even at `$5–$10/month`, A.K. defaulted to OpenAI first out of habit and was unsure whether prompt caching was worth the implementation effort without seeing concrete dollar math first.
- **What Changed in TokenTrim:** Added per-workload lever breakdown pills (`Downgrade`, `Caching`, `Batch`, `Routing`, `Meterline 20%`) directly inside each workload card in `ResultsDashboard.tsx` so users immediately see exact caching dollar impact alongside the Top-3 quality/price comparison table.

---

## Conversation 3 — F.I.
- **Role & Stage:** Independent Student Builder developing a personal AI assistant (`LAPI`) — Early Testing Phase
- **Approximate Monthly LLM Spend:** `< $5/month` on Gemini 2.0 Flash API (untracked testing usage)
- **Direct Quotes:**
  1. *"Bhai mai apne personal AI assistant project LAPI mein Gemini 2.0 Flash API use kar raha hoon. Abhi project testing phase mein hai, toh monthly usage aur cost dono zyada nahi hain. Honestly, exact spending track nahi karta."* [I'm using the Gemini 2.0 Flash API in my personal AI assistant project LAPI. It's still in testing, so usage and cost aren't high—honestly, I don't track exact spending.]
  2. *"Prompt caching ka concept bhi samajh aaya, but practically kitni savings hoti hain aur cache hit rate kitna milta hai, isko lekar abhi bhi thoda confusion hai."* [I understand prompt caching conceptually, but I'm still confused about practical savings and realistic cache hit rates.]
  3. *"Bas $3,670 se $17.83 monthly cost tak aana thoda unrealistic laga. Pricing assumptions aur savings calculation ko aur transparent karoge toh project aur convincing lagega."* [Dropping from $3,670 to $17.83/month felt a bit unrealistic. Making pricing assumptions and savings math more transparent will make the project much more convincing.]
- **Most Surprising Insight:** F.I.'s candid pushback on our initial demo preset (`$3,670/mo → $17.83/mo` from downgrading Claude Opus 4 all the way to Llama 3.1 8B) proved that *mathematically true* 99% reductions can actually *hurt* credibility on a landing page if the default example looks contrived.
- **What Changed in TokenTrim:** On Day 6, replaced the extreme `Opus 4 → Llama 8B` default preset in `src/components/TokenTrimApp.tsx` with a balanced, realistic `GPT-4o` (frontier chat) + `Claude Sonnet 4` (nightly summarisation) default stack and surfaced per-line lever dollar tags in `ResultsDashboard.tsx` so every saving reconciles visibly.
