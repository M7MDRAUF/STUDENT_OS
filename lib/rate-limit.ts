import { headers } from "next/headers";

type RateLimitStore = {
  [key: string]: number[]; // array of timestamps
};

const globalForRateLimit = globalThis as unknown as {
  rateLimitStore?: RateLimitStore;
};

const store = globalForRateLimit.rateLimitStore || {};
if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.rateLimitStore = store;
}

interface RateLimitConfig {
  limit: number; // number of requests allowed in the window
  windowMs: number; // window duration in milliseconds
}

export function rateLimit(
  key: string,
  config: RateLimitConfig,
): { success: boolean; limit: number; remaining: number; reset: number } {
  const now = Date.now();
  const windowStart = now - config.windowMs;

  if (!store[key]) {
    store[key] = [];
  }

  // Filter out timestamps outside the sliding window
  store[key] = store[key].filter((timestamp) => timestamp > windowStart);

  if (store[key].length >= config.limit) {
    const oldestTimestamp = store[key][0];
    const reset = oldestTimestamp + config.windowMs;
    return {
      success: false,
      limit: config.limit,
      remaining: 0,
      reset,
    };
  }

  store[key].push(now);
  return {
    success: true,
    limit: config.limit,
    remaining: config.limit - store[key].length,
    reset: now + config.windowMs,
  };
}

export function getClientIp(): string {
  const hdrs = headers();
  const forwardedFor = hdrs.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }
  return hdrs.get("x-real-ip") || "127.0.0.1";
}
