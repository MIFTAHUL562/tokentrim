/**
 * Lightweight per-IP sliding-window rate limiter + hard daily spend cap guard.
 * Used by both /api/intake (LLM endpoint) and /api/reports (lead capture).
 * Guarantees visitors cannot exceed the daily LLM budget (< $5/day).
 */

interface WindowBucket {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const ipBuckets = new Map<string, WindowBucket>();

// Hard daily LLM call cap: at ~$0.002 per intake call, 500 calls/day <= $1.00/day (well under $5/day cap)
export const MAX_DAILY_LLM_CALLS = 500;
let dailyLlmCount = 0;
let dailyResetDate = new Date().toISOString().slice(0, 10);

export function checkIpRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  now: number = Date.now()
): RateLimitResult {
  const bucket = ipBuckets.get(key) ?? { timestamps: [] };
  const cutoff = now - windowMs;
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    ipBuckets.set(key, bucket);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  ipBuckets.set(key, bucket);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - bucket.timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function checkAndIncrementDailyLlmCap(
  today: string = new Date().toISOString().slice(0, 10)
): { allowed: boolean; used: number; limit: number } {
  if (today !== dailyResetDate) {
    dailyResetDate = today;
    dailyLlmCount = 0;
  }

  if (dailyLlmCount >= MAX_DAILY_LLM_CALLS) {
    return { allowed: false, used: dailyLlmCount, limit: MAX_DAILY_LLM_CALLS };
  }

  dailyLlmCount += 1;
  return { allowed: true, used: dailyLlmCount, limit: MAX_DAILY_LLM_CALLS };
}

/** Test helper to reset in-memory rate-limit state cleanly between unit tests */
export function resetRateLimitersForTest(): void {
  ipBuckets.clear();
  dailyLlmCount = 0;
  dailyResetDate = new Date().toISOString().slice(0, 10);
}
