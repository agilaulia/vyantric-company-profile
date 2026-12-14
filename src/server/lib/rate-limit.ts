/**
 * Sliding-window rate limiter (in-memory).
 *
 * Good enough for a single Node process (local run, one container). On
 * serverless/multi-instance deployments each instance keeps its own window —
 * swap `hits` for Redis/Upstash if strict global limits are needed.
 */
export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterSeconds: number };

export class SlidingWindowLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  check(key: string, now = Date.now()): RateLimitResult {
    const windowStart = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((t) => t > windowStart);

    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      const retryAfterMs = recent[0] + this.windowMs - now;
      return { allowed: false, remaining: 0, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
    }

    recent.push(now);
    this.hits.set(key, recent);
    this.prune(windowStart);
    return { allowed: true, remaining: this.limit - recent.length, retryAfterSeconds: 0 };
  }

  /** Opportunistic cleanup so the map cannot grow without bound. */
  private prune(windowStart: number) {
    if (this.hits.size < 1000) return;
    for (const [key, times] of this.hits) {
      if (times.every((t) => t <= windowStart)) this.hits.delete(key);
    }
  }
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}

const globalForLimiter = globalThis as unknown as { assessmentLimiter?: SlidingWindowLimiter };

export function getAssessmentLimiter(): SlidingWindowLimiter {
  if (!globalForLimiter.assessmentLimiter) {
    const limit = Number(process.env.ASSESSMENT_RATE_LIMIT_PER_MINUTE) || 10;
    globalForLimiter.assessmentLimiter = new SlidingWindowLimiter(limit, 60_000);
  }
  return globalForLimiter.assessmentLimiter;
}
