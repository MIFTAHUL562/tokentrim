import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { optimizeWorkloads } from "@/lib/costEngine";
import { sendReportEmail } from "@/lib/email";
import { MODEL_BY_ID } from "@/lib/models";
import { checkIpRateLimit } from "@/lib/rateLimit";
import { generateReportId, saveReport } from "@/lib/reportStore";
import { IntakeWorkloadLineSchema } from "@/lib/types";

const SaveReportRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid work or personal email"),
  companyName: z.string().trim().max(100).optional(),
  role: z.string().trim().max(80).optional(),
  spendBand: z
    .enum(["under_500", "500_2k", "2k_10k", "10k_50k", "over_50k"])
    .optional(),
  priceDropAlerts: z.boolean().default(false),
  workloads: z.array(IntakeWorkloadLineSchema).min(1).max(10),
});

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkIpRateLimit(`reports:${ip}`, 10, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many saved reports from this IP. Please try again in ${rate.retryAfterSeconds}s.`,
      },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = SaveReportRequestSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message || "Invalid submission fields" },
      { status: 400 }
    );
  }

  for (const w of parsed.data.workloads) {
    if (!MODEL_BY_ID[w.modelId]) {
      return NextResponse.json(
        { error: `Unknown modelId: ${w.modelId}` },
        { status: 400 }
      );
    }
  }

  const normalizedWorkloads = parsed.data.workloads.map((w, idx) => ({
    ...w,
    id: `saved-${idx + 1}`,
  }));

  // Recompute report deterministically on the server so client cannot tamper with savings
  const report = optimizeWorkloads(normalizedWorkloads);
  const createdAt = new Date().toISOString();
  const id = generateReportId(normalizedWorkloads, createdAt);

  const { storage } = await saveReport({
    id,
    createdAt,
    email: parsed.data.email,
    companyName: parsed.data.companyName || undefined,
    role: parsed.data.role || undefined,
    spendBand: parsed.data.spendBand,
    priceDropAlerts: parsed.data.priceDropAlerts,
    workloads: normalizedWorkloads,
    report,
  });

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    req.nextUrl.origin;
  const shareUrl = `${origin}/r/${id}`;

  const emailResult = await sendReportEmail({
    to: parsed.data.email,
    reportUrl: shareUrl,
    report,
  });

  return NextResponse.json({
    id,
    shareUrl,
    storage,
    emailSent: emailResult.sent,
    emailNote: emailResult.sent
      ? "We emailed your shareable report link!"
      : "Report saved! Copy your unique shareable link below.",
  });
}
