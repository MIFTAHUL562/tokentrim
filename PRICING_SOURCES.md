# Pricing Sources

All prices are in USD per 1 million tokens (1M tokens). Every model price in `src/lib/models.ts` traces directly to the official provider pricing pages below.

## OpenAI
- GPT-4o: input $2.50 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- GPT-4o prompt caching: write $2.50 / read $1.25 per 1M tokens (50% discount) — https://openai.com/api/pricing/ — checked 2026-12-16
- GPT-4.1: input $2.00 / output $8.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- GPT-4.1 prompt caching: write $2.00 / read $0.50 per 1M tokens (75% discount) — https://openai.com/api/pricing/ — checked 2026-12-16
- GPT-4o mini: input $0.15 / output $0.60 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- GPT-4o mini prompt caching: write $0.15 / read $0.075 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- Batch API: 50% discount across supported models (24-hour completion window) — https://openai.com/api/pricing/ — checked 2026-12-16

## Anthropic
- Claude Opus 4: input $15.00 / output $75.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Claude Opus 4 prompt caching: write $18.75 / read $1.50 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Claude Sonnet 4: input $3.00 / output $15.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Claude Sonnet 4 prompt caching: write $3.75 / read $0.30 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Claude 3.5 Haiku: input $0.80 / output $4.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Claude 3.5 Haiku prompt caching: write $1.00 / read $0.08 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Message Batches API: 50% discount across Claude models — https://www.anthropic.com/pricing — checked 2026-12-16

## Google (Gemini)
- Gemini 2.5 Pro: input $1.25 / output $10.00 per 1M tokens (prompts <= 200k tokens) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 2.5 Pro context caching: write $1.25 / read $0.3125 per 1M tokens (75% discount) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 2.5 Flash: input $0.15 / output $0.60 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 2.5 Flash context caching: write $0.15 / read $0.0375 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 2.0 Flash-Lite: input $0.075 / output $0.30 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch Mode: 50% discount on supported Gemini models — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

## Mistral
- Mistral Large 2: input $2.00 / output $6.00 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- Mistral Small 3: input $0.10 / output $0.30 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- Ministral 8B: input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- Batch API: 50% discount on supported Mistral models — https://mistral.ai/pricing — checked 2026-12-16

## DeepSeek
- DeepSeek R1: input $0.55 / output $2.19 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek R1 context caching: write $0.55 / read $0.14 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek V3: input $0.27 / output $1.10 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek V3 context caching: write $0.27 / read $0.07 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek V3 (Off-Peak UTC 16:30–00:30): input $0.135 / output $0.55 per 1M tokens (cache read $0.035) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16

## Groq (Hosted Open-Weight Llama)
- Llama 3.3 70B Versatile: input $0.59 / output $0.79 per 1M tokens — https://groq.com/pricing/ — checked 2026-12-16
- Llama 4 Scout 17B: input $0.11 / output $0.34 per 1M tokens — https://groq.com/pricing/ — checked 2026-12-16
- Llama 3.1 8B Instant: input $0.05 / output $0.08 per 1M tokens — https://groq.com/pricing/ — checked 2026-12-16
- Groq Batch API: 50% discount for 24h async batch jobs — https://groq.com/pricing/ — checked 2026-12-16
