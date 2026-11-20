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

/** Past this many keys, the oldest are forgotten, so memory stays bounded. */
export const MAX_TRACKED_KEYS = 10_000;

/**
 * Removes the windows that are over, then the oldest ones if there are still
 * too many.
 * @param windows The windows, by key, oldest first.
 * @param now The current time.
 */
function forgetOldWindows(windows: Map<string, Window>, now: number): void {
  for (const [key, window] of windows) {
    if (window.resetAt <= now) windows.delete(key);
  }
  for (const key of windows.keys()) {
    if (windows.size < MAX_TRACKED_KEYS) break;
    windows.delete(key);
  }
}

/**
 * Creates a rate limiter that counts attempts per key, in fixed windows. It
 * keeps its counts in memory, which suits the single Fly machine: a restart
 * resets them.
 * @param rule How many attempts per window.
 * @param clock Gives the current time, to control it in tests.
 * @returns The limiter. check() counts one attempt and says whether it may go
 * on.
 */
export function createRateLimiter(
  rule: RateLimitRule,
  clock: () => number = Date.now,
): RateLimiter {
  const windows = new Map<string, Window>();

  /**
   * Counts one attempt of a key.
   * @param key Who is trying, usually the client address.
   * @returns Whether the attempt may go on.
   */
  function check(key: string): RateLimitResult {
    const now = clock();
    let window = windows.get(key);
    if (!window || window.resetAt <= now) {
      if (windows.size >= MAX_TRACKED_KEYS) forgetOldWindows(windows, now);
      windows.delete(key);
      window = { count: 0, resetAt: now + rule.windowMs };
      windows.set(key, window);
    }
    if (window.count >= rule.limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((window.resetAt - now) / 1000),
      };
    }
    window.count += 1;
    return { allowed: true, remaining: rule.limit - window.count };
  }

  return { check };
}
