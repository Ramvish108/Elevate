import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

function createLocalLimiter(limit: number, windowMs: number) {
  const entries = new Map<string, { count: number; resetAt: number }>();
  return {
    async limit(identifier: string) {
      const now = Date.now();
      let entry = entries.get(identifier);
      if (!entry || entry.resetAt <= now) {
        entry = { count: 0, resetAt: now + windowMs };
        entries.set(identifier, entry);
      }
      entry.count += 1;
      return { success: entry.count <= limit };
    },
  };
}

function createLimiter(prefix: string, limit: number, window: "10 m" | "1 m" | "1 h", windowMs: number) {
  if (!redis) return createLocalLimiter(limit, windowMs);
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    analytics: false,
    prefix,
  });
}

export const reviewLimiter = createLimiter("elevate:rl:review", 10, "10 m", 10 * 60 * 1000);
export const visitLimiter = createLimiter("elevate:rl:visit", 60, "1 m", 60 * 1000);
export const leadLimiter = createLimiter("elevate:rl:lead", 5, "1 h", 60 * 60 * 1000);