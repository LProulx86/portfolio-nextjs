import "server-only";

export type RateLimitRule = {
  /** How many attempts a key may make in one window. */
  limit: number;
  windowMs: number;
};

export type RateLimitResult =
  | { allowed: true; remaining: number }
  | { allowed: false; retryAfterSeconds: number };

export type RateLimiter = {
  check: (key: string) => RateLimitResult;
};

type Window = { count: number; resetAt: number };

const MINUTE = 60 * 1000;

/** The contact form: 5 messages per hour from one address. */
export const CONTACT_RATE_LIMIT: RateLimitRule = {
  limit: 5,
  windowMs: 60 * MINUTE,
};

/** Sign-in: 10 attempts per 15 minutes from one address. */
export const SIGN_IN_RATE_LIMIT: RateLimitRule = {
  limit: 10,
  windowMs: 15 * MINUTE,
};

/** Past this many live windows, new keys are refused. */
export const MAX_TRACKED_KEYS = 10_000;

/**
 * Gives the seconds left before a time.
 * @param resetAt The time.
 * @param now The current time.
 * @returns The seconds, rounded up.
 */
function secondsUntil(resetAt: number, now: number): number {
  return Math.ceil((resetAt - now) / 1000);
}

/**
 * Creates a rate limiter that counts attempts per key, in fixed windows, in
 * memory.
 * @param rule How many attempts per window.
 * @param clock Gives a time in milliseconds that never goes back.
 * @returns The limiter. check() counts one attempt and says whether it may go
 * on.
 */
export function createRateLimiter(
  rule: RateLimitRule,
  clock: () => number = () => performance.now(),
): RateLimiter {
  const windows = new Map<string, Window>();

  /**
   * Removes the windows that have ended, from the front of the map.
   * @param now The current time.
   */
  function removeEndedWindows(now: number): void {
    for (const [key, window] of windows) {
      if (window.resetAt > now) return;
      windows.delete(key);
    }
  }

  /**
   * Counts one attempt of a key.
   * @param key Who is trying, from clientKey().
   * @returns Whether the attempt may go on.
   */
  function check(key: string): RateLimitResult {
    const now = clock();
    removeEndedWindows(now);

    let window = windows.get(key);
    if (!window) {
      if (windows.size >= MAX_TRACKED_KEYS) {
        const [oldest] = windows.values();
        return {
          allowed: false,
          retryAfterSeconds: secondsUntil(oldest.resetAt, now),
        };
      }
      window = { count: 0, resetAt: now + rule.windowMs };
      windows.set(key, window);
    }

    if (window.count >= rule.limit) {
      return {
        allowed: false,
        retryAfterSeconds: secondsUntil(window.resetAt, now),
      };
    }
    window.count += 1;
    return { allowed: true, remaining: rule.limit - window.count };
  }

  return { check };
}
