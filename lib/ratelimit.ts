type Bucket = { tokens: number, last: number };

const buckets = new Map<string, Bucket>();

export async function rateLimit(key: string, limit = 10, perSeconds = 60) {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { tokens: limit, last: now };
  // refill
  const elapsed = (now - bucket.last) / 1000;
  if (elapsed > 0) {
    const refill = Math.floor(elapsed * (limit / perSeconds));
    if (refill > 0) bucket.tokens = Math.min(limit, bucket.tokens + refill);
  }
  bucket.last = now;
  if (bucket.tokens > 0) {
    bucket.tokens -= 1;
    buckets.set(key, bucket);
    return { ok: true, remaining: bucket.tokens };
  }
  return { ok: false };
}
