import "server-only";
// Rate limiting shared by every serverless instance (Upstash Redis, sliding window).
// Dev without keys: an in-memory limiter so the flow still works locally.
// Production without keys: FAIL CLOSED (503). A forgotten env var must not silently
// turn spam and brute-force protection off.
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Window = `${number} ${"s" | "m" | "h"}`;
const RULES = {
  analytics: { limit: 120, window: "1 m" },
  enquiry: { limit: 5, window: "1 h" },
  "login-ip": { limit: 10, window: "15 m" },
  "login-email": { limit: 30, window: "1 h" },
} satisfies Record<string, { limit: number; window: Window }>;
export type Bucket = keyof typeof RULES;

export type LimitResult =
  | { ok: true }
  | { ok: false; status: 429; retryAfter: number }
  | { ok: false; status: 503; retryAfter: 0 };

// Accept both Upstash's own names and the ones Vercel's Upstash integration sets.
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
export const hasRateLimitStore = Boolean(url && token);

let limiters: Map<Bucket, Ratelimit> | null = null;
function upstash(bucket: Bucket) {
  if (!limiters) {
    const redis = new Redis({ url: url!, token: token! });
    limiters = new Map(
      (Object.keys(RULES) as Bucket[]).map((b) => [b, new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(RULES[b].limit, RULES[b].window),
        prefix: `rl:${b}`,
        analytics: false,
      })]),
    );
  }
  return limiters.get(bucket)!;
}

// Dev-only fallback (per process, resets on restart).
const memory = new Map<string, number[]>();
const ms = (w: Window) => { const [n, u] = w.split(" "); return Number(n) * { s: 1e3, m: 6e4, h: 36e5 }[u as "s" | "m" | "h"]; };
function inMemory(bucket: Bucket, id: string): LimitResult {
  const { limit, window } = RULES[bucket];
  const now = Date.now(), span = ms(window), key = `${bucket}:${id}`;
  const hits = (memory.get(key) ?? []).filter((t) => now - t < span);
  if (hits.length >= limit) return { ok: false, status: 429, retryAfter: Math.ceil((hits[0] + span - now) / 1000) };
  hits.push(now); memory.set(key, hits);
  return { ok: true };
}

export async function rateLimit(bucket: Bucket, id: string): Promise<LimitResult> {
  if (!hasRateLimitStore) {
    if (process.env.NODE_ENV === "production") {
      console.error("[ratelimit] UPSTASH_REDIS_REST_URL/TOKEN missing in production: refusing request");
      return { ok: false, status: 503, retryAfter: 0 };
    }
    return inMemory(bucket, id);
  }
  try {
    const r = await upstash(bucket).limit(id);
    return r.success ? { ok: true } : { ok: false, status: 429, retryAfter: Math.max(1, Math.ceil((r.reset - Date.now()) / 1000)) };
  } catch (e) {
    console.error("[ratelimit] Upstash error: refusing request", e);
    return { ok: false, status: 503, retryAfter: 0 };
  }
}

/** Client IP. On Vercel, x-forwarded-for is set by the edge (clients can't spoof the first hop). */
export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export function limitedResponse(r: Exclude<LimitResult, { ok: true }>, message = "Too many requests, try again later.") {
  return r.status === 503
    ? new Response("Temporarily unavailable. Please try again later.", { status: 503 })
    : new Response(message, { status: 429, headers: { "Retry-After": String(r.retryAfter) } });
}
