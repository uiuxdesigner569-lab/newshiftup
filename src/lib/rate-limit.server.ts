/**
 * Fixed-window rate limiter for server routes.
 *
 * When Upstash Redis (or Vercel KV, which is Upstash under the hood) credentials are set, counts are
 * shared across every serverless instance, so the limit holds no matter which instance gets the
 * request. Without them it falls back to an in-memory map: still useful against a single client
 * hammering a warm instance, but each cold instance starts from zero.
 *
 * Env (either pair):
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
 *   KV_REST_API_URL / KV_REST_API_TOKEN
 */

export type Window = { limit: number; seconds: number };
export type RateResult = { ok: true } | { ok: false; retryAfter: number };

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

const memory = new Map<string, { count: number; resetAt: number }>();
const MEMORY_MAX_KEYS = 10_000;

function memoryHit(key: string, seconds: number): { count: number; ttl: number } {
  const now = Date.now();
  if (memory.size > MEMORY_MAX_KEYS) {
    for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
    if (memory.size > MEMORY_MAX_KEYS) memory.clear();
  }
  let entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + seconds * 1000 };
    memory.set(key, entry);
  }
  entry.count += 1;
  return { count: entry.count, ttl: Math.ceil((entry.resetAt - now) / 1000) };
}

async function redisHit(key: string, seconds: number): Promise<{ count: number; ttl: number }> {
  const res = await fetch(`${REDIS_URL}/multi-exec`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, String(seconds), "NX"],
      ["TTL", key],
    ]),
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) throw new Error(`rate limit store returned ${res.status}`);
  const out = (await res.json()) as Array<{ result?: number; error?: string }>;
  const count = Number(out[0]?.result);
  const ttl = Number(out[2]?.result);
  if (!Number.isFinite(count)) throw new Error("rate limit store gave no count");
  return { count, ttl: ttl > 0 ? ttl : seconds };
}

/**
 * Counts one hit for `id` in every window and reports whether any window is over its limit.
 * If the shared store is down, it falls back to memory rather than letting everything through.
 */
export async function rateLimit(scope: string, id: string, windows: Window[]): Promise<RateResult> {
  let retryAfter = 0;
  for (const w of windows) {
    const key = `rl:${scope}:${w.seconds}:${id}`;
    let hit: { count: number; ttl: number };
    if (REDIS_URL && REDIS_TOKEN) {
      try {
        hit = await redisHit(key, w.seconds);
      } catch (error) {
        console.error("[rate-limit] shared store failed, using memory", error);
        hit = memoryHit(key, w.seconds);
      }
    } else {
      hit = memoryHit(key, w.seconds);
    }
    if (hit.count > w.limit) retryAfter = Math.max(retryAfter, hit.ttl);
  }
  return retryAfter > 0 ? { ok: false, retryAfter } : { ok: true };
}

/** The caller's IP as the edge saw it. On Vercel, x-real-ip is set by the platform and cannot be spoofed. */
export function clientIp(request: Request): string {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return request.headers.get("cf-connecting-ip")?.trim() || "unknown";
}
