/**
 * Fixed-window Redis-backed rate limiter.
 *
 * Uses a shared Redis instance so limits are enforced across all server
 * processes and survive restarts. State lives under the `ratelimit:` key
 * namespace with a per-window TTL.
 *
 * Limits here are abuse guards, not billing quotas (which live in the DB).
 */

import type { MiddlewareHandler } from "hono";
import { connection } from "@sme-suite/queue";

const KEY_PREFIX = "ratelimit:";

interface WindowState {
  count: number;
  resetAt: number;
}

/**
 * Attempt to consume one slot for `key` within the current window.
 * Returns the window state (count + reset time) if allowed, or `null` if
 * the limit is exceeded.
 */
export async function consume(
  key: string,
  max: number,
  windowMs: number,
): Promise<WindowState | null> {
  const now = Date.now();
  const windowKey = `${KEY_PREFIX}${key}`;
  const count = await connection.incr(windowKey);

  if (count === 1) {
    await connection.pexpire(windowKey, windowMs);
    return { count, resetAt: now + windowMs };
  }

  if (count > max) {
    return null;
  }

  const ttlMs = await connection.pttl(windowKey);
  const resetAt = ttlMs > 0 ? now + ttlMs : now + windowMs;
  return { count, resetAt };
}

/**
 * Returns the number of seconds until the window resets for `key`, or 0 if no
 * active window exists.
 */
export async function retryAfterSeconds(key: string): Promise<number> {
  const ttlMs = await connection.pttl(`${KEY_PREFIX}${key}`);
  if (ttlMs <= 0) return 0;
  return Math.ceil(ttlMs / 1000);
}

/**
 * Hono middleware factory. Derives a rate-limit key from the request, responds
 * with 429 + Retry-After when the limit is exceeded.
 */
export function rateLimitMiddleware(options: {
  keyFn: (c: Parameters<MiddlewareHandler>[0]) => string;
  max: number;
  windowMs: number;
  message?: string;
}): MiddlewareHandler {
  return async (c, next) => {
    const key = options.keyFn(c);
    const result = await consume(key, options.max, options.windowMs);

    if (!result) {
      c.header("Retry-After", String(await retryAfterSeconds(key)));
      return c.json({ error: options.message ?? "Too many requests" }, 429);
    }

    await next();
  };
}

/** Extract the best available client IP from Hono context. */
export function clientIp(c: Parameters<MiddlewareHandler>[0]): string {
  return (
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
    c.req.header("x-real-ip") ??
    "unknown"
  );
}