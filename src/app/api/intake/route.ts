import { NextRequest, NextResponse } from "next/server";
import { validateIntakePayload } from "@/lib/intakeValidator";
import { MODEL_CATALOG } from "@/lib/models";
import { checkAndIncrementDailyLlmCap, checkIpRateLimit } from "@/lib/rateLimit";

const MAX_INPUT_CHARS = 1200;
const RATE_LIMIT_MAX_PER_HOUR = 12;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

const ALLOWED_MODEL_IDS = MODEL_CATALOG.map((m) => `${m.id} (${m.providerName} ${m.name})`).join(", ");

const SYSTEM_PROMPT = `You are a strict JSON parser for TokenTrim, an LLM API cost optimizer.
Convert the user's plain-English description of their AI/LLM workloads into a JSON object matching this exact schema:
{
  "workloads": [
    {
      "label": "Short descriptive name (max 60 chars)",
      "modelId": "ONE of the exact allowed IDs below",
      "requestsPerMonth": integer (1 to 1000000000),
      "avgInputTokens": integer (10 to 500000),
      "avgOutputTokens": integer (1 to 100000),
      "taskType": "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 0.95,
      "batchableShare": number between 0 and 1,
      "inferredFields": array of field names you had to estimate because the user didn't specify them explicitly
    }
  ],
  "assumptionsNote": "One concise sentence summarizing your key inferences"
}

Allowed modelIds: ${ALLOWED_MODEL_IDS}

Rules:
- Return ONLY valid JSON. No markdown fences, no commentary.
- Never compute cost or savings — only extract the structured workload inputs.
- If the user mentions "GPT-4" or "GPT-4-class", map to "openai-gpt-4o". If they mention "Claude" without a tier, map to "anthropic-claude-sonnet-4".
- Always populate inferredFields honestly whenever you estimate token counts, prefix share, batchability, or quality tier.`;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkIpRateLimit(`intake:${ip}`, RATE_LIMIT_MAX_PER_HOUR, RATE_LIMIT_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        status: "fallback",
        error: `Rate limit reached. Please try again in ${rate.retryAfterSeconds}s or use the manual form below.`,
      },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: { description?: unknown };
  try {
    body = (await req.json()) as { description?: unknown };
  } catch {
    return NextResponse.json(
      { status: "fallback", error: "Invalid request body. Please use the manual form." },
      { status: 400 }
    );
  }

  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (description.length < 10) {
    return NextResponse.json(
      {
        status: "fallback",
        error: "Please describe your workload in at least 10 characters, or enter it manually below.",
      },
      { status: 400 }
    );
  }

  if (description.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      {
        status: "fallback",
        error: `Input exceeds ${MAX_INPUT_CHARS} characters. Please shorten your description or use the manual form.`,
      },
      { status: 400 }
    );
  }

  const dailyCap = checkAndIncrementDailyLlmCap();
  if (!dailyCap.allowed) {
    return NextResponse.json(
      {
        status: "fallback",
        error: "Daily AI intake budget cap reached for today. The deterministic manual calculator below is 100% available!",
      },
      { status: 503 }
    );
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!geminiKey && !openaiKey) {
    return NextResponse.json(
      {
        status: "fallback",
        error: "AI intake is currently offline (no server API key configured). Please enter or edit your workloads manually below.",
      },
      { status: 200 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);

  try {
    let rawJsonText = "";

    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: "user", parts: [{ text: description }] }],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 1000,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`Gemini upstream error (${res.status})`);
      }
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      rawJsonText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    } else if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.1,
          max_tokens: 1000,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: description },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error(`OpenAI upstream error (${res.status})`);
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawJsonText = data.choices?.[0]?.message?.content ?? "";
    }

    const parsedJson: unknown = JSON.parse(rawJsonText);
    const validated = validateIntakePayload(parsedJson);

    if (!validated.ok) {
      return NextResponse.json(
        {
          status: "fallback",
          error: `AI returned unexpected fields (${validated.error}). Switched to manual form so your numbers stay accurate.`,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      status: "ok",
      workloads: validated.workloads,
      assumptionsNote: validated.assumptionsNote,
    });
  } catch {
    return NextResponse.json(
      {
        status: "fallback",
        error: "AI intake timed out or could not parse your description. Please review or enter your workloads manually below.",
      },
      { status: 200 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
