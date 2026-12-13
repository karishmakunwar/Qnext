import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

/**
 * Shared (multi-instance) rate limiter backed by Upstash Redis.
 * Enabled automatically when UPSTASH_REDIS_REST_URL / TOKEN are present;
 * otherwise callers fall back to the in-memory limiter.
 */
const hasConfig = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);

const limiter = hasConfig
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(30, '60 s'),
      analytics: false,
      prefix: 'qnext:public-token',
      timeout: 2000,
    })
  : null;

export function isSharedRateLimitEnabled() {
  return Boolean(limiter);
}

/**
 * Returns { success, remaining, reset } from the shared limiter, or null when
 * Upstash is not configured or the call fails (caller should use fallback).
 */
export async function checkSharedRateLimit(identifier) {
  if (!limiter) return null;
  try {
    const result = await limiter.limit(identifier);
    return {
      success: result.success,
      remaining: result.remaining,
      reset: result.reset,
    };
  } catch (err) {
    console.error('Shared rate limit failed, using fallback:', err?.message || err);
    return null;
  }
}
