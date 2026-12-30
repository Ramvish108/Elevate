import "server-only";
import { Redis } from "@upstash/redis";

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

const KEY = "elevate:visits:total";
let localCount = 0;

export async function incrementVisit(): Promise<number> {
  if (!redis) return ++localCount;
  const count = await redis.incr(KEY);
  return count;
}

export async function getVisitCount(): Promise<number> {
  if (!redis) return localCount;
  const count = await redis.get<number>(KEY);
  return count ?? 0;
}