import { afterEach, describe, expect, it, vi } from "vitest";
import { createRateLimiter, MAX_TRACKED_KEYS } from "./rate-limit";

const RULE = { limit: 3, windowMs: 60_000 };

/**
 * Creates a clock the test moves by hand.
 * @returns The clock and a function to move it forward.
 */
function createClock() {
  let now = 1_000_000;
  return {
    /**
     * Gives the time the test set.
     * @returns The time, in milliseconds.
     */
    clock: () => now,
    /**
     * Moves the clock forward.
     * @param milliseconds How far.
     */
    advance(milliseconds: number) {
      now += milliseconds;
    },
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("createRateLimiter", () => {
  it("does not depend on the date of the system", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: 10_000_000 });
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 });
    limiter.check("1.2.3.4");

    vi.setSystemTime(0);
    expect(limiter.check("1.2.3.4").allowed).toBe(false);

    vi.setSystemTime(20_000_000);
    expect(limiter.check("1.2.3.4").allowed).toBe(false);
  });

  it("allows the attempts of the rule, then refuses", () => {
    const { clock } = createClock();
    const limiter = createRateLimiter(RULE, clock);

    expect(limiter.check("1.2.3.4")).toEqual({ allowed: true, remaining: 2 });
    expect(limiter.check("1.2.3.4")).toEqual({ allowed: true, remaining: 1 });
    expect(limiter.check("1.2.3.4")).toEqual({ allowed: true, remaining: 0 });
    expect(limiter.check("1.2.3.4")).toEqual({
      allowed: false,
      retryAfterSeconds: 60,
    });
  });

  it("counts each key apart", () => {
    const { clock } = createClock();
    const limiter = createRateLimiter(RULE, clock);
    for (let attempt = 0; attempt < RULE.limit; attempt++) {
      limiter.check("1.2.3.4");
    }

    expect(limiter.check("1.2.3.4").allowed).toBe(false);
    expect(limiter.check("5.6.7.8").allowed).toBe(true);
  });

  it("allows attempts again once the window is over", () => {
    const { clock, advance } = createClock();
    const limiter = createRateLimiter(RULE, clock);
    for (let attempt = 0; attempt <= RULE.limit; attempt++) {
      limiter.check("1.2.3.4");
    }

    advance(30_000);
    expect(limiter.check("1.2.3.4")).toEqual({
      allowed: false,
      retryAfterSeconds: 30,
    });

    advance(30_000);
    expect(limiter.check("1.2.3.4")).toEqual({ allowed: true, remaining: 2 });
  });

  it("keeps a blocked key blocked through a flood of new keys", () => {
    const { clock, advance } = createClock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 }, clock);
    limiter.check("blocked");

    for (let index = 0; index < MAX_TRACKED_KEYS; index++) {
      advance(1);
      limiter.check(`key-${index}`);
    }

    expect(limiter.check("blocked").allowed).toBe(false);
  });

  it("refuses new keys while full, until the oldest window ends", () => {
    const { clock, advance } = createClock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 }, clock);
    for (let index = 0; index < MAX_TRACKED_KEYS; index++) {
      limiter.check(`key-${index}`);
    }

    advance(20_000);
    expect(limiter.check("newcomer")).toEqual({
      allowed: false,
      retryAfterSeconds: 40,
    });

    advance(40_000);
    expect(limiter.check("newcomer")).toEqual({ allowed: true, remaining: 0 });
  });
});
