import { GraphQLError } from "graphql";

/**
 * Small in-memory fixed-window rate limiter (one API instance is enough for
 * this app; a shared store such as Redis would be needed behind several).
 */
export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now
  ) {}

  /** Records a hit and returns the number of seconds to wait (0 = allowed). */
  hit(key: string): number {
    const now = this.now();
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      this.cleanup(now);
      return 0;
    }
    entry.count += 1;
    if (entry.count > this.limit) {
      return Math.ceil((entry.resetAt - now) / 1000);
    }
    return 0;
  }

  reset(key: string): void {
    this.hits.delete(key);
  }

  private cleanup(now: number) {
    if (this.hits.size < 10_000) return;
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
  }
}

export class TooManyRequestsError extends GraphQLError {
  constructor(retryAfter: number) {
    super(
      `Trop de tentatives. Réessaie dans ${Math.max(1, Math.ceil(retryAfter / 60))} min.`,
      { extensions: { code: "TOO_MANY_REQUESTS", retryAfter } }
    );
  }
}

/** Throws TooManyRequestsError if any of the keys exceeded its limit. */
export const enforce = (limiter: RateLimiter, keys: string[]): void => {
  for (const key of keys) {
    const wait = limiter.hit(key);
    if (wait > 0) throw new TooManyRequestsError(wait);
  }
};

const FIFTEEN_MINUTES = 15 * 60 * 1000;

export const limiters = {
  // login: 10 attempts per IP and per e-mail every 15 minutes
  login: new RateLimiter(10, FIFTEEN_MINUTES),
  // register: 5 accounts per IP per hour
  register: new RateLimiter(5, 4 * FIFTEEN_MINUTES),
  // recovery e-mails and code checks
  recovery: new RateLimiter(5, FIFTEEN_MINUTES),
};
