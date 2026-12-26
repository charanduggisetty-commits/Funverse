import { NextRequest } from "next/server";

interface Bucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Sliding-window in-memory rate limiter (safe default for single instance and dev/tests).
 * For multi-instance Vercel production traffic, set UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN to enforce global limits (see README).
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  nowMs: number = Date.now()
): RateLimitResult {
  const cutoff = nowMs - windowMs;
  const bucket = rateBuckets.get(key) ?? { timestamps: [] };
  const fresh = bucket.timestamps.filter((t) => t > cutoff);

  if (fresh.length >= maxRequests) {
    const oldest = fresh[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
    bucket.timestamps = fresh;
    rateBuckets.set(key, bucket);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  fresh.push(nowMs);
  bucket.timestamps = fresh;
  rateBuckets.set(key, bucket);

  // Opportunistic cleanup to keep memory bounded
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.timestamps.every((t) => t <= cutoff)) rateBuckets.delete(k);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - fresh.length),
    retryAfterSec: 0,
  };
}

export function resetRateLimitsForTest(): void {
  rateBuckets.clear();
}

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 64);
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "local";
}

/**
 * Validates same-origin CSRF protection for state-changing requests.
 */
export function verifySameOrigin(req: NextRequest): boolean {
  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) return false;
    } catch {
      return false;
    }
  }
  const referer = req.headers.get("referer");
  if (!origin && referer && host) {
    try {
      if (new URL(referer).host !== host) return false;
    } catch {
      return false;
    }
  }
  return true;
}

// --- Daily AI spending & request cap -----------------------------------------
interface DailyUsage {
  date: string;
  requests: number;
  estCostCents: number;
}

let dailyAiUsage: DailyUsage = {
  date: new Date().toISOString().slice(0, 10),
  requests: 0,
  estCostCents: 0,
};

function syncUsageDay(): void {
  const today = new Date().toISOString().slice(0, 10);
  if (dailyAiUsage.date !== today) {
    dailyAiUsage = { date: today, requests: 0, estCostCents: 0 };
  }
}

export function checkDailyAiCap(): { allowed: boolean; remainingRequests: number } {
  syncUsageDay();
  const maxReqs = Math.max(1, Number(process.env.MAX_DAILY_AI_REQUESTS ?? "100") || 100);
  const maxCostCents = Math.max(1, Number(process.env.MAX_DAILY_AI_EST_COST_CENTS ?? "200") || 200);
  const allowed =
    dailyAiUsage.requests < maxReqs && dailyAiUsage.estCostCents < maxCostCents;
  return {
    allowed,
    remainingRequests: Math.max(0, maxReqs - dailyAiUsage.requests),
  };
}

export function recordDailyAiUsage(estCostCents = 1): void {
  syncUsageDay();
  dailyAiUsage.requests += 1;
  dailyAiUsage.estCostCents += Math.max(0, estCostCents);
}

export function resetDailyAiUsageForTest(): void {
  dailyAiUsage = {
    date: new Date().toISOString().slice(0, 10),
    requests: 0,
    estCostCents: 0,
  };
}
