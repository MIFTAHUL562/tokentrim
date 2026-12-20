import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { optimizeWorkloads } from "./costEngine.ts";
import { MODEL_CATALOG } from "./models.ts";
import {
  IntakeWorkloadLineSchema,
  type CostOptimizationReport,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from "./types.ts";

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

const TASK_TYPES: TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

const QUALITY_TIERS: QualityRequirement[] = [
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
];

const STATELESS_PREFIX = "s1_";
const MAX_STATELESS_INFLATED_BYTES = 4096;

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

/**
 * Encodes ONLY public workload parameters and creation timestamp into a compact,
 * URL-safe deflate-compressed ID (`s1_<base64url>`). Private lead PII (email,
 * companyName, role, spendBand) is never accepted by this function, making PII
 * leakage mathematically impossible even on stateless serverless deployments.
 */
export function encodeStatelessReportId(
  workloads: WorkloadLine[],
  createdAtIso: string
): string {
  const epochSec = Math.floor(new Date(createdAtIso).getTime() / 1000) || 0;
  const compactRows = workloads.map((w) => [
    w.label.slice(0, 80),
    MODEL_CATALOG.findIndex((m) => m.id === w.modelId),
    Math.round(w.requestsPerMonth),
    Math.round(w.avgInputTokens),
    Math.round(w.avgOutputTokens),
    TASK_TYPES.indexOf(w.taskType),
    QUALITY_TIERS.indexOf(w.qualityRequirement),
    Math.round(w.repeatedPrefixShare * 100),
    Math.round(w.batchableShare * 100),
  ]);

  const json = JSON.stringify([epochSec, compactRows]);
  const compressed = deflateRawSync(Buffer.from(json, "utf-8"), { level: 9 });
  return `${STATELESS_PREFIX}${compressed.toString("base64url")}`;
}

/**
 * Decodes and validates a stateless public report ID (`s1_<base64url>`),
 * deterministically recomputing the full report via `optimizeWorkloads()`.
 */
export function decodeStatelessReportId(id: string): PublicReportRecord | null {
  if (!id.startsWith(STATELESS_PREFIX)) return null;
  const encoded = id.slice(STATELESS_PREFIX.length);
  if (!/^[A-Za-z0-9_-]{8,1024}$/.test(encoded)) return null;

  try {
    const rawBuf = Buffer.from(encoded, "base64url");
    const inflated = inflateRawSync(rawBuf, {
      maxOutputLength: MAX_STATELESS_INFLATED_BYTES,
    });
    const parsed = JSON.parse(inflated.toString("utf-8")) as unknown;
    if (!Array.isArray(parsed) || parsed.length !== 2) return null;

    const [epochSec, rows] = parsed;
    if (typeof epochSec !== "number" || !Number.isFinite(epochSec) || epochSec <= 0) {
      return null;
    }
    if (!Array.isArray(rows) || rows.length < 1 || rows.length > 10) {
      return null;
    }

    const workloads: WorkloadLine[] = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!Array.isArray(r) || r.length !== 9) return null;
      const [
        label,
        modelIdx,
        requestsPerMonth,
        avgInputTokens,
        avgOutputTokens,
        taskIdx,
        qualIdx,
        prefixPct,
        batchPct,
      ] = r;

      const model =
        typeof modelIdx === "number" && modelIdx >= 0 && modelIdx < MODEL_CATALOG.length
          ? MODEL_CATALOG[modelIdx]
          : undefined;
      const taskType =
        typeof taskIdx === "number" && taskIdx >= 0 && taskIdx < TASK_TYPES.length
          ? TASK_TYPES[taskIdx]
          : undefined;
      const qualityRequirement =
        typeof qualIdx === "number" && qualIdx >= 0 && qualIdx < QUALITY_TIERS.length
          ? QUALITY_TIERS[qualIdx]
          : undefined;

      if (!model || !taskType || !qualityRequirement) return null;
      if (typeof prefixPct !== "number" || typeof batchPct !== "number") return null;

      const candidate = IntakeWorkloadLineSchema.safeParse({
        label,
        modelId: model.id,
        requestsPerMonth,
        avgInputTokens,
        avgOutputTokens,
        taskType,
        qualityRequirement,
        repeatedPrefixShare: prefixPct / 100,
        batchableShare: batchPct / 100,
        inferredFields: [],
      });

      if (!candidate.success) return null;
      workloads.push({
        ...candidate.data,
        id: `saved-${i + 1}`,
      });
    }

    const createdAt = new Date(epochSec * 1000).toISOString();
    const report = optimizeWorkloads(workloads);
    return {
      id,
      createdAt,
      workloads,
      report,
    };
  } catch {
    return null;
  }
}

export function generateReportId(
  workloads?: WorkloadLine[],
  createdAtIso?: string
): string {
  if (getSupabaseConfig() || !workloads || workloads.length === 0) {
    return randomBytes(6).toString("base64url");
  }
  return encodeStatelessReportId(workloads, createdAtIso ?? new Date().toISOString());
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

export async function saveReport(
  record: StoredReportRecord
): Promise<{ storage: "supabase" | "local" | "stateless" }> {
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

  // Persist to local JSON file in local dev; on read-only serverless instances,
  // stateless `s1_` report IDs still resolve deterministically across cold starts.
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
    return { storage: "local" };
  } catch {
    return { storage: record.id.startsWith(STATELESS_PREFIX) ? "stateless" : "local" };
  }
}

export async function getPublicReportById(id: string): Promise<PublicReportRecord | null> {
  if (!/^[A-Za-z0-9_-]{4,1040}$/.test(id)) {
    return null;
  }

  const sb = getSupabaseConfig();
  if (sb && id.length <= 32) {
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
      // Fall through to memory/local/stateless fallback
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

  if (id.startsWith(STATELESS_PREFIX)) {
    return decodeStatelessReportId(id);
  }

  return null;
}
