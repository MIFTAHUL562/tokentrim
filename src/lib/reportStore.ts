import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { CostOptimizationReport, WorkloadLine } from "./types.ts";

export interface StoredReportRecord {
  id: string;
  createdAt: string;
  /** Private lead fields — NEVER returned by public report endpoints */
  email: string;
  companyName?: string;
  role?: string;
  spendBand?: string;
  priceDropAlerts: boolean;
  /** Public report data */
  workloads: WorkloadLine[];
  report: CostOptimizationReport;
}

export interface PublicReportRecord {
  id: string;
  createdAt: string;
  workloads: WorkloadLine[];
  report: CostOptimizationReport;
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "reports.json");
const memoryStore = new Map<string, StoredReportRecord>();

export function generateReportId(): string {
  return randomBytes(6).toString("base64url");
}

/**
 * Strips all private lead information (email, companyName, role, spendBand)
 * before returning a report on public shareable URLs (/r/[id]).
 */
export function toPublicReport(record: StoredReportRecord): PublicReportRecord {
  return {
    id: record.id,
    createdAt: record.createdAt,
    workloads: record.workloads,
    report: record.report,
  };
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export async function saveReport(record: StoredReportRecord): Promise<{ storage: "supabase" | "local" }> {
  memoryStore.set(record.id, record);

  const sb = getSupabaseConfig();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/tokentrim_reports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: record.id,
        created_at: record.createdAt,
        email: record.email,
        company_name: record.companyName ?? null,
        role: record.role ?? null,
        spend_band: record.spendBand ?? null,
        price_drop_alerts: record.priceDropAlerts,
        workloads: record.workloads,
        report: record.report,
      }),
    });

    if (res.ok) {
      return { storage: "supabase" };
    }
  }

  // Fallback to local JSON file storage for local dev/preview
  try {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    let existing: Record<string, StoredReportRecord> = {};
    try {
      const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
      existing = JSON.parse(raw) as Record<string, StoredReportRecord>;
    } catch {
      existing = {};
    }
    existing[record.id] = record;
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(existing, null, 2), "utf-8");
  } catch {
    // Serverless read-only filesystem: memoryStore still holds the record
  }

  return { storage: "local" };
}

export async function getPublicReportById(id: string): Promise<PublicReportRecord | null> {
  if (!/^[A-Za-z0-9_-]{4,32}$/.test(id)) {
    return null;
  }

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const res = await fetch(
        `${sb.url}/rest/v1/tokentrim_reports?id=eq.${encodeURIComponent(id)}&select=id,created_at,workloads,report`,
        {
          headers: {
            apikey: sb.key,
            Authorization: `Bearer ${sb.key}`,
          },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<{
          id: string;
          created_at: string;
          workloads: WorkloadLine[];
          report: CostOptimizationReport;
        }>;
        if (rows[0]) {
          return {
            id: rows[0].id,
            createdAt: rows[0].created_at,
            workloads: rows[0].workloads,
            report: rows[0].report,
          };
        }
      }
    } catch {
      // Fall through to memory/local fallback
    }
  }

  const fromMem = memoryStore.get(id);
  if (fromMem) {
    return toPublicReport(fromMem);
  }

  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    const all = JSON.parse(raw) as Record<string, StoredReportRecord>;
    if (all[id]) {
      memoryStore.set(id, all[id]);
      return toPublicReport(all[id]);
    }
  } catch {
    // File not present
  }

  return null;
}
