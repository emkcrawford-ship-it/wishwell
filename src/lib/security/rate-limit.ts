/**
 * Minimal in-memory rate limiter.
 *
 * This is intentionally simple and works correctly for local development and
 * single-instance deployments. It does NOT work correctly across multiple
 * serverless instances (each Vercel lambda has its own memory), which is
 * exactly the situation a real production deployment runs in.
 *
 * Before launch, swap the `hit()` implementation below for a shared store:
 *   - Upstash Redis + @upstash/ratelimit (recommended for Vercel — HTTP-based,
 *     no persistent connection needed from a serverless function)
 *   - Or a `rate_limit_hits` Postgres table in Supabase if you want to avoid
 *     adding another vendor, at the cost of a bit more latency per request.
 *
 * The function signature is designed so that swap doesn't touch call sites.
 */

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

const buckets = new Map<string, { count: number; resetAt: number }>();

export function hit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, resetAt: existing.resetAt };
}

/** Best-effort client identifier for anonymous rate limiting (IP-based). */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() ?? "unknown";
}
