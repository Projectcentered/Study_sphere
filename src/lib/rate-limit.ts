import { getDb } from "./mongodb";

export interface RateLimitConfig {
  key: string;
  max: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  remaining: number;
  resetAt: Date;
}

/**
 * Native MongoDB atomic rate limit checker using TTL cleanup.
 */
export async function checkRateLimit({
  key,
  max,
  windowMs,
}: RateLimitConfig): Promise<RateLimitResult> {
  const db = await getDb();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowMs);

  const col = db.collection("rate_limits");

  // Clean expired record if any
  await col.deleteMany({ key, expiresAt: { $lt: now } });

  const record = await col.findOneAndUpdate(
    { key },
    {
      $inc: { count: 1 },
      $setOnInsert: { key, createdAt: now, expiresAt },
    },
    { upsert: true, returnDocument: "after" }
  );

  const currentCount = record?.count || 1;
  const allowed = currentCount <= max;
  const remaining = Math.max(0, max - currentCount);
  const resetAt = record?.expiresAt || expiresAt;

  return {
    allowed,
    count: currentCount,
    remaining,
    resetAt,
  };
}
