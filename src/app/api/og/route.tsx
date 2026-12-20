import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

function formatUsd(raw: string | null, fallback: string): string {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return `$${Math.round(num).toLocaleString("en-US")}`;
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const current = formatUsd(searchParams.get("current"), "$3,400");
  const optimized = formatUsd(searchParams.get("optimized"), "$620");
  const annual = formatUsd(searchParams.get("annual"), "$33,360");
  const pctRaw = Number(searchParams.get("pct"));
  const pct = Number.isFinite(pctRaw) && pctRaw >= 0 && pctRaw <= 100 ? Math.round(pctRaw) : 82;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #090d1a 0%, #1e1b4b 55%, #064e3b 100%)",
          color: "#ffffff",
          padding: "56px 64px",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(99, 102, 241, 0.2)",
              border: "1px solid rgba(129, 140, 248, 0.45)",
              borderRadius: "999px",
              padding: "8px 20px",
              fontSize: 22,
              fontWeight: 700,
              color: "#c7d2fe",
            }}
          >
            TokenTrim by Meterline · LLM Cost Audit
          </div>
          <div
            style={{
              display: "flex",
              background: "rgba(16, 185, 129, 0.22)",
              border: "1px solid rgba(52, 211, 153, 0.5)",
              borderRadius: "999px",
              padding: "8px 22px",
              fontSize: 24,
              fontWeight: 800,
              color: "#6ee7b7",
            }}
          >
            {`${pct}% Cost Reduction`}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", fontSize: 28, color: "#94a3b8", fontWeight: 600 }}>
            Projected Annual LLM API Savings
          </div>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 900, color: "#34d399", lineHeight: 1 }}>
            {`${annual} / yr`}
          </div>
        </div>

        <div style={{ display: "flex", gap: "28px" }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              background: "rgba(15, 23, 42, 0.72)",
              border: "1px solid rgba(148, 163, 184, 0.25)",
              borderRadius: "20px",
              padding: "24px 28px",
            }}
          >
            <div style={{ display: "flex", fontSize: 20, color: "#94a3b8" }}>Current Monthly Spend</div>
            <div style={{ display: "flex", fontSize: 42, fontWeight: 800, marginTop: "6px" }}>
              {`${current}/mo`}
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              background: "rgba(15, 23, 42, 0.72)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              borderRadius: "20px",
              padding: "24px 28px",
            }}
          >
            <div style={{ display: "flex", fontSize: 20, color: "#a7f3d0" }}>Optimized Monthly Spend</div>
            <div style={{ display: "flex", fontSize: 42, fontWeight: 800, color: "#6ee7b7", marginTop: "6px" }}>
              {`${optimized}/mo`}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
