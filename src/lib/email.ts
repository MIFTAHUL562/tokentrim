import type { CostOptimizationReport } from "./types.ts";

export interface EmailSendResult {
  sent: boolean;
  reason?: string;
}

function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

/**
 * Sends a transactional email via Resend with the user's unique shareable report link.
 * Falls back gracefully when RESEND_API_KEY is not configured in local dev.
 */
export async function sendReportEmail(params: {
  to: string;
  reportUrl: string;
  report: CostOptimizationReport;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  const from = process.env.RESEND_FROM_EMAIL || "TokenTrim <onboarding@resend.dev>";
  const subject =
    params.report.ctaTier === "already_efficient"
      ? "Your TokenTrim LLM Cost Audit — Your Stack Is Already Lean"
      : `Your TokenTrim Report: Save ${formatUsd(params.report.totalAnnualSavings)}/year on LLM APIs`;

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;">
      <h2 style="color:#1e1b4b;">Your TokenTrim LLM Cost Report</h2>
      <p>Here is your deterministic cost optimization summary:</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr>
          <td style="padding:10px;border:1px solid #e2e8f0;"><strong>Current Monthly Spend</strong></td>
          <td style="padding:10px;border:1px solid #e2e8f0;">${formatUsd(params.report.currentMonthlySpend)}/mo</td>
        </tr>
        <tr>
          <td style="padding:10px;border:1px solid #e2e8f0;"><strong>Optimized Monthly Spend</strong></td>
          <td style="padding:10px;border:1px solid #e2e8f0;">${formatUsd(params.report.optimizedMonthlySpend)}/mo</td>
        </tr>
        <tr>
          <td style="padding:10px;border:1px solid #e2e8f0;"><strong>Projected Annual Savings</strong></td>
          <td style="padding:10px;border:1px solid #e2e8f0;color:#059669;font-weight:700;">${formatUsd(params.report.totalAnnualSavings)}/yr (${params.report.savingsPercent.toFixed(0)}% off)</td>
        </tr>
      </table>
      <p>
        <a href="${params.reportUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">
          View &amp; Share Your Full Report →
        </a>
      </p>
      <p style="font-size:12px;color:#64748b;margin-top:20px;">
        Note: Your email and company name are stripped from the public shareable link.
      </p>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      return { sent: false, reason: `Resend HTTP ${res.status}` };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: "Network error sending email" };
  }
}
